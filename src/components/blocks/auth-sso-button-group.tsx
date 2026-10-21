"use client";

import { SimpleIcon } from "@/components/simple-icon";
import { linkedinIcon } from "@/components/brand-icons";
import { siApple, siGithub, siGoogle } from "simple-icons";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api-config";
import { getOrCreateDeviceId } from "@/lib/device-id";

interface SsoButtonGroupProps {
  accountId?: string;
}

export function SsoButtonGroup({ accountId }: SsoButtonGroupProps) {
  // The provider round-trip discards our query string, so accountId and
  // deviceId are forwarded to the engine, which packs them into OAuth `state`.
  // deviceId is required: a session minted for a different device can never be
  // refreshed by this browser.
  const startSso = async (provider: string) => {
    const deviceId = await getOrCreateDeviceId();
    const params = new URLSearchParams({ deviceId });
    if (accountId) {
      params.set("accountId", accountId);
    }
    window.location.href = `${API_BASE_URL}/auth/${provider}?${params.toString()}`;
  };

  return (
    <div className="mt-4 flex flex-col gap-2">
      <div className="relative mb-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" type="button" onClick={() => void startSso("google")}>
          <SimpleIcon icon={siGoogle} className="mr-2" />
          Google
        </Button>
        <Button variant="outline" type="button" onClick={() => void startSso("github")}>
          <SimpleIcon icon={siGithub} className="mr-2" />
          GitHub
        </Button>
        <Button variant="outline" type="button" onClick={() => void startSso("microsoft")}>
          Microsoft
        </Button>
        <Button variant="outline" type="button" onClick={() => void startSso("apple")}>
          <SimpleIcon icon={siApple} className="mr-2" />
          Apple
        </Button>
        <Button variant="outline" type="button" className="col-span-2" onClick={() => void startSso("linkedin")}>
          <SimpleIcon icon={linkedinIcon} className="mr-2" />
          LinkedIn
        </Button>
      </div>
    </div>
  );
}
