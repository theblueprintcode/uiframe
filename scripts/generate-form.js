const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const schemaPathArg = args.find((a) => a.startsWith("--schema="));
const schemaPath = schemaPathArg ? schemaPathArg.split("=")[1] : null;

if (!schemaPath) {
  console.error("Usage: bun run generate:form --schema=path/to/schema.json");
  process.exit(1);
}

const absoluteSchemaPath = path.resolve(process.cwd(), schemaPath);

if (!fs.existsSync(absoluteSchemaPath)) {
  console.error(`Schema file not found at ${absoluteSchemaPath}`);
  process.exit(1);
}

const metadata = JSON.parse(fs.readFileSync(absoluteSchemaPath, "utf-8"));
const entityName = metadata.entityName;
const fields = metadata.fields;

const formsDir = path.join(__dirname, "../src/components/forms");
if (!fs.existsSync(formsDir)) {
  fs.mkdirSync(formsDir, { recursive: true });
}

// 1. Generate Zod Schema
const generateZodSchema = (fields) => {
  const schemaLines = fields.map((field) => {
    let zodType = "z.string()";
    if (field.type === "number") zodType = "z.coerce.number()";
    if (field.type === "boolean") zodType = "z.boolean()";
    if (field.type === "enum" && field.options) {
      zodType = `z.enum([${field.options.map((o) => `'${o}'`).join(", ")}])`;
    }

    let rules = zodType;
    if (field.required) rules += `.min(1, "${field.name} is required")`;
    else rules += `.optional()`;

    return `  ${field.name}: ${rules},`;
  });

  return `import { z } from "zod";\n\nexport const ${entityName}Schema = z.object({\n${schemaLines.join("\n")}\n});\n\nexport type ${entityName}FormValues = z.infer<typeof ${entityName}Schema>;\n`;
};

// 2. Generate React Hook Form Component
const generateFormComponent = (fields) => {
  const imports = `import React from 'react';\nimport { useForm } from 'react-hook-form';\nimport { zodResolver } from '@hookform/resolvers/zod';\nimport { ${entityName}Schema, type ${entityName}FormValues } from './${entityName}Schema';\nimport { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';\nimport { Input } from '@/components/ui/input';\nimport { Button } from '@/components/ui/button';\nimport { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';\nimport { Textarea } from '@/components/ui/textarea';\n`;

  const fieldComponents = fields
    .map((field) => {
      let uiComponent = `<Input placeholder="Enter ${field.name}" {...field} />`;

      if (field.ui === "textarea") {
        uiComponent = `<Textarea placeholder="Enter ${field.name}" {...field} />`;
      } else if (field.ui === "select" && field.options) {
        uiComponent = `
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select ${field.name}" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                ${field.options.map((o) => `<SelectItem value="${o}">${o}</SelectItem>`).join("\n                ")}
              </SelectContent>
            </Select>
      `.trim();
      } else if (field.type === "number") {
        uiComponent = `<Input type="number" placeholder="Enter ${field.name}" {...field} />`;
      }

      return `
        <FormField
          control={form.control}
          name="${field.name}"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="capitalize">${field.name}</FormLabel>
              <FormControl>
                ${uiComponent}
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />`;
    })
    .join("\n");

  return `${imports}
export function ${entityName}Form({ initialData, onSubmit }: { initialData?: Partial<${entityName}FormValues>, onSubmit: (data: ${entityName}FormValues) => void }) {
  const form = useForm<${entityName}FormValues>({
    resolver: zodResolver(${entityName}Schema),
    defaultValues: initialData || {},
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        ${fieldComponents}
        <Button type="submit">Submit {entityName}</Button>
      </form>
    </Form>
  );
}
`;
};

// Write files
const schemaFile = path.join(formsDir, `${entityName}Schema.ts`);
const formFile = path.join(formsDir, `${entityName}Form.tsx`);

fs.writeFileSync(schemaFile, generateZodSchema(fields), "utf-8");
fs.writeFileSync(formFile, generateFormComponent(fields), "utf-8");

console.log(`✅ Generated Form and Schema for ${entityName} successfully!`);
console.log(`Files created:\n  - ${schemaFile}\n  - ${formFile}`);
