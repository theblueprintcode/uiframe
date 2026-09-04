"use client";

import { useState } from "react";
import { useSettingsStore } from "@/stores/settings-store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "next-themes";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Palette } from "lucide-react";
import { cn } from "@/lib/utils";

const predefinedPalettes = [
  {
    name: "Midnight Blue",
    primary: "#0041BA",
    secondary: "#1E293B",
    accent: "#38BDF8",
  },
  {
    name: "Obsidian Purple",
    primary: "#6D28D9",
    secondary: "#18181B",
    accent: "#A78BFA",
  },
  {
    name: "Forest Green",
    primary: "#15803D",
    secondary: "#0F172A",
    accent: "#4ADE80",
  },
  {
    name: "Sunset Orange",
    primary: "#C2410C",
    secondary: "#1C1917",
    accent: "#FB923C",
  },
  {
    name: "Crimson Red",
    primary: "#BE123C",
    secondary: "#27272A",
    accent: "#FDA4AF",
  },
];

export default function SettingsAppearancePage() {
  const { 
    theme, 
    setTheme: setStoreTheme, 
    primaryColor, 
    secondaryColor,
    accentColor,
    setColors,
    setPrimaryColor,
    setSecondaryColor,
    setAccentColor
  } = useSettingsStore();
  
  const { setTheme: setNextTheme } = useTheme();

  const [localPrimary, setLocalPrimary] = useState(primaryColor);
  const [localSecondary, setLocalSecondary] = useState(secondaryColor || "#1E293B");
  const [localAccent, setLocalAccent] = useState(accentColor || "#38BDF8");
  
  const [isSaved, setIsSaved] = useState(false);

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    setStoreTheme(newTheme);
    setNextTheme(newTheme);
  };

  const handleSelectPalette = (palette: typeof predefinedPalettes[0]) => {
    setLocalPrimary(palette.primary);
    setLocalSecondary(palette.secondary);
    setLocalAccent(palette.accent);
  };

  const handleSave = () => {
    setPrimaryColor(localPrimary);
    setSecondaryColor(localSecondary);
    setAccentColor(localAccent);
    
    // Dynamically inject into CSS root if you are tracking them this way
    document.documentElement.style.setProperty("--primary", localPrimary);
    document.documentElement.style.setProperty("--secondary", localSecondary);
    document.documentElement.style.setProperty("--accent", localAccent);

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h3 className="text-lg font-medium">Appearance & Branding</h3>
        <p className="text-sm text-muted-foreground">
          Customize the look and feel of the application to match your brand identity.
        </p>
      </div>
      <Separator />

      <div className="space-y-10">
        <div className="space-y-4">
          <Label className="text-base font-medium">Theme Preference</Label>
          <div className="flex gap-4">
            <Button 
              variant={theme === "light" ? "default" : "outline"}
              onClick={() => handleThemeChange("light")}
              className="w-32"
            >
              Light
            </Button>
            <Button 
              variant={theme === "dark" ? "default" : "outline"}
              onClick={() => handleThemeChange("dark")}
              className="w-32"
            >
              Dark
            </Button>
            <Button 
              variant={theme === "system" ? "default" : "outline"}
              onClick={() => handleThemeChange("system")}
              className="w-32"
            >
              System
            </Button>
          </div>
        </div>
        
        <Separator />

        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-muted-foreground" />
              <Label className="text-base font-medium">Curated Palettes</Label>
            </div>
            <p className="text-sm text-muted-foreground">
              Select a professionally designed color palette to instantly theme your dashboard.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {predefinedPalettes.map((palette) => {
              const isSelected = palette.primary === localPrimary && palette.secondary === localSecondary;
              
              return (
                <div 
                  key={palette.name}
                  onClick={() => handleSelectPalette(palette)}
                  className={cn(
                    "relative overflow-hidden rounded-xl border-2 cursor-pointer transition-all hover:border-primary/50 bg-background",
                    isSelected ? "border-primary shadow-sm" : "border-border"
                  )}
                >
                  <div className="flex h-16 w-full">
                    <div className="w-1/2 h-full" style={{ backgroundColor: palette.primary }}></div>
                    <div className="w-1/4 h-full" style={{ backgroundColor: palette.secondary }}></div>
                    <div className="w-1/4 h-full" style={{ backgroundColor: palette.accent }}></div>
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <span className="font-medium text-sm">{palette.name}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-primary" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <Separator />

        <div className="space-y-6">
          <div className="space-y-1">
            <Label className="text-base font-medium">Custom Brand Colors</Label>
            <p className="text-sm text-muted-foreground">
              Fine-tune individual color shades for maximum control.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Primary Color</Label>
              <div className="flex flex-col gap-2">
                <Input 
                  type="color" 
                  value={localPrimary} 
                  onChange={(e) => setLocalPrimary(e.target.value)} 
                  className="w-full h-12 p-1 cursor-pointer rounded-lg"
                />
                <Input 
                  type="text" 
                  value={localPrimary} 
                  onChange={(e) => setLocalPrimary(e.target.value)} 
                  className="uppercase font-mono text-sm"
                  placeholder="#0041BA"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Secondary Color</Label>
              <div className="flex flex-col gap-2">
                <Input 
                  type="color" 
                  value={localSecondary} 
                  onChange={(e) => setLocalSecondary(e.target.value)} 
                  className="w-full h-12 p-1 cursor-pointer rounded-lg"
                />
                <Input 
                  type="text" 
                  value={localSecondary} 
                  onChange={(e) => setLocalSecondary(e.target.value)} 
                  className="uppercase font-mono text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Accent Color</Label>
              <div className="flex flex-col gap-2">
                <Input 
                  type="color" 
                  value={localAccent} 
                  onChange={(e) => setLocalAccent(e.target.value)} 
                  className="w-full h-12 p-1 cursor-pointer rounded-lg"
                />
                <Input 
                  type="text" 
                  value={localAccent} 
                  onChange={(e) => setLocalAccent(e.target.value)} 
                  className="uppercase font-mono text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6">
          <Button size="lg" onClick={handleSave} className="w-full sm:w-auto">
            {isSaved ? "Theme Settings Saved!" : "Save Brand Settings"}
          </Button>
        </div>
      </div>
    </div>
  );
}
