import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "TheBlueprintCode",
  logo: "/logo.png",
  version: packageJson.version,
  copyright: `© ${currentYear}, TheBlueprintCode.`,
  meta: {
    title: "The Blueprint Engine - UI Frame",
    description:
      "The Blueprint Engine is a modern, open-source dashboard built with Next.js 16, Tailwind CSS v4, and shadcn/ui. Perfect for SaaS apps, admin panels, and internal tools.",
  },
};
