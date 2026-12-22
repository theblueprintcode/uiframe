"use client";

import { useEffect, useRef, useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { z } from "zod";

import { useAuthStore } from "@/stores/auth-store";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SsoButtonGroup } from "./auth-sso-button-group";

const formSchema = z.object({
  email: z.email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  accountId: z.string().min(1, { message: "Organization ID is required." }),
  remember: z.boolean().optional(),
});

export function LoginForm() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  // A failed SSO round-trip redirects back here with the engine's reason.
  // Read on the client rather than via useSearchParams(), which would opt this
  // statically prerendered page into dynamic rendering.
  const reportedErrorRef = useRef(false);
  useEffect(() => {
    if (reportedErrorRef.current) return;
    const ssoError = new URLSearchParams(window.location.search).get("error");
    if (ssoError) {
      reportedErrorRef.current = true;
      toast.error(ssoError);
      // Clear it so a refresh doesn't replay the same toast.
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      accountId: "",
      remember: false,
    },
  });

  const [loginMode, setLoginMode] = useState<"account" | "admin">("account");
  const [showPassword, setShowPassword] = useState(false);

  const accountId = form.watch("accountId");
  // Default to empty if accountId isn't filled yet, to prevent broken query parameters
  const ssoAccountId = accountId || "";

  async function onSubmit(data: z.infer<typeof formSchema>) {
    try {
      await login({
        email: data.email,
        password: data.password,
        accountId: data.accountId,
      });
      toast.success("Successfully logged in.");
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to log in.");
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FieldGroup className="gap-4">
        <Controller
          control={form.control}
          name="accountId"
          render={({ field, fieldState }) => {
            return (
              <div className="flex flex-col gap-3">
                <Tabs
                  value={loginMode}
                  onValueChange={(val) => {
                    setLoginMode(val as "account" | "admin");
                    if (val === "admin") {
                      field.onChange("__root__");
                    } else {
                      field.onChange("");
                    }
                  }}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="account">Organization User</TabsTrigger>
                    <TabsTrigger value="admin">Root User</TabsTrigger>
                  </TabsList>
                </Tabs>

                {loginMode === "account" && (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="login-account-id">Organization ID</FieldLabel>
                    <Input
                      {...field}
                      id="login-account-id"
                      type="text"
                      placeholder="Enter Organization ID"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              </div>
            );
          }}
        />
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-email">Email Address</FieldLabel>
              <Input
                {...field}
                id="login-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <Link
                  href="/auth/forgot-password"
                  prefetch={false}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  {...field}
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  aria-invalid={fieldState.invalid}
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  ) : (
                    <EyeIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span className="sr-only">{showPassword ? "Hide password" : "Show password"}</span>
                </Button>
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="remember"
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
              <Checkbox
                id="login-remember"
                name={field.name}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                aria-invalid={fieldState.invalid}
              />
              <FieldContent>
                <FieldLabel htmlFor="login-remember" className="font-normal">
                  Remember me
                </FieldLabel>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>
      <Button className="w-full" type="submit">
        Login
      </Button>

      {loginMode === "account" && <SsoButtonGroup accountId={ssoAccountId} />}
    </form>
  );
}
