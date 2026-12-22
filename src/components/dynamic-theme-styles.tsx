"use client";

import { useSettingsStore } from "@/stores/settings-store";

// Helper to determine if text should be light or dark based on background hex color
function getContrastColor(hexColor: string) {
  // Remove hash if it exists
  const hex = hexColor.replace("#", "");
  // Convert 3-char hex to 6-char
  const fullHex =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;

  const r = parseInt(fullHex.substring(0, 2), 16);
  const g = parseInt(fullHex.substring(2, 4), 16);
  const b = parseInt(fullHex.substring(4, 6), 16);

  // Calculate relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  // Return white for dark backgrounds, very dark gray for light backgrounds
  return luminance > 0.5 ? "#020617" : "#ffffff";
}

export function DynamicThemeStyles() {
  const { primaryColor, secondaryColor, accentColor } = useSettingsStore();

  const primaryForeground = primaryColor ? getContrastColor(primaryColor) : "#ffffff";
  const secondaryForeground = secondaryColor ? getContrastColor(secondaryColor) : "#ffffff";
  const accentForeground = accentColor ? getContrastColor(accentColor) : "#ffffff";

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
        :root {
          --primary: ${primaryColor};
          --primary-foreground: ${primaryForeground};
          --secondary: ${secondaryColor};
          --secondary-foreground: ${secondaryForeground};
          --accent: ${accentColor};
          --accent-foreground: ${accentForeground};
        }
        .dark {
          --primary: ${primaryColor};
          --primary-foreground: ${primaryForeground};
          --secondary: ${secondaryColor};
          --secondary-foreground: ${secondaryForeground};
          --accent: ${accentColor};
          --accent-foreground: ${accentForeground};
        }
      `,
      }}
    />
  );
}
