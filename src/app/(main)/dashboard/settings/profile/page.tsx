"use client";

import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function ProfileSettingsPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Profile</h3>
        <p className="text-sm text-muted-foreground">
          Update your personal account details.
        </p>
      </div>
      <Separator />

      <div className="space-y-4 max-w-xl">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input 
            id="fullName" 
            defaultValue={user?.fullName || ""} 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input 
            id="email" 
            type="email"
            defaultValue={user?.email || ""} 
            disabled
          />
          <p className="text-xs text-muted-foreground">
            Your email address is used for login and cannot be changed here.
          </p>
        </div>

        <div className="pt-4">
          <Button>Save Profile</Button>
        </div>
      </div>
    </div>
  );
}
