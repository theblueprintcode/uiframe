"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function OrganizationSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Organization</h3>
        <p className="text-sm text-muted-foreground">
          Manage your organization's details and settings.
        </p>
      </div>
      <Separator />

      <div className="space-y-4 max-w-xl">
        <div className="space-y-2">
          <Label htmlFor="orgId">Organization ID</Label>
          <Input 
            id="orgId" 
            defaultValue="" 
            disabled
          />
          <p className="text-xs text-muted-foreground">
            This is your unique organization identifier. It cannot be changed.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="orgName">Organization Name</Label>
          <Input 
            id="orgName" 
            defaultValue="" 
          />
        </div>

        <div className="pt-4">
          <Button>Save Organization</Button>
        </div>
      </div>
    </div>
  );
}
