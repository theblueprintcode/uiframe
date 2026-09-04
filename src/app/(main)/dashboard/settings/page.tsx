"use client";

import { useState } from "react";
import { useSettingsStore } from "@/stores/settings-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function SettingsGeneralPage() {
  const { appName, appLogo, supportEmail, setAppName, setAppLogo, setSupportEmail } = useSettingsStore();

  const [localAppName, setLocalAppName] = useState(appName);
  const [localSupportEmail, setLocalSupportEmail] = useState(supportEmail);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setAppName(localAppName);
    setSupportEmail(localSupportEmail);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAppLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setAppLogo(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">General Settings</h3>
        <p className="text-sm text-muted-foreground">
          Configure the core identity of your application.
        </p>
      </div>
      <Separator />

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="appName">App Name</Label>
          <Input 
            id="appName" 
            value={localAppName} 
            onChange={(e) => setLocalAppName(e.target.value)} 
          />
          <p className="text-xs text-muted-foreground">
            This is the name that will be displayed in the sidebar and auth screens.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="supportEmail">Support Email</Label>
          <Input 
            id="supportEmail" 
            type="email"
            value={localSupportEmail} 
            onChange={(e) => setLocalSupportEmail(e.target.value)} 
          />
        </div>

        <div className="space-y-2 pt-4">
          <Label>App Logo</Label>
          <div className="flex items-center gap-4 mt-2">
            {appLogo ? (
              <div className="relative w-20 h-20 rounded-md overflow-hidden border bg-muted flex items-center justify-center p-2">
                <img src={appLogo} alt="Logo" className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-md border border-dashed flex items-center justify-center text-muted-foreground bg-muted/50 text-xs text-center p-2">
                No Logo
              </div>
            )}
            
            <div className="flex flex-col gap-2">
              <Input 
                type="file" 
                accept="image/*"
                onChange={handleLogoUpload}
                className="max-w-[250px]"
              />
              {appLogo && (
                <Button variant="destructive" size="sm" onClick={removeLogo} className="w-fit">
                  Remove Logo
                </Button>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Recommended size: 256x256px. Max 1MB (saved to local storage).
          </p>
        </div>

        <div className="pt-6">
          <Button onClick={handleSave}>
            {isSaved ? "Saved!" : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
