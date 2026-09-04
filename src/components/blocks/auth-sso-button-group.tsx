"use client";

import { SimpleIcon } from "@/components/simple-icon";
import { siApple, siDiscord, siGithub, siGoogle } from "simple-icons";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api-config";

interface SsoButtonGroupProps {
  accountId?: string;
}

export function SsoButtonGroup({ accountId }: SsoButtonGroupProps) {
  const getAuthUrl = (provider: string) => {
    let url = `${API_BASE_URL}/auth/${provider}/login`;
    if (accountId) {
      url += `?accountId=${accountId}`;
    }
    return url;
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
        <Button variant="outline" type="button" onClick={() => window.location.href = getAuthUrl("google")}>
          <SimpleIcon icon={siGoogle} className="mr-2" />
          Google
        </Button>
        <Button variant="outline" type="button" onClick={() => window.location.href = getAuthUrl("github")}>
          <SimpleIcon icon={siGithub} className="mr-2" />
          GitHub
        </Button>
        <Button variant="outline" type="button" onClick={() => window.location.href = getAuthUrl("microsoft")}>
          Microsoft
        </Button>
        <Button variant="outline" type="button" onClick={() => window.location.href = getAuthUrl("apple")}>
          <SimpleIcon icon={siApple} className="mr-2" />
          Apple
        </Button>
        <Button variant="outline" type="button" className="col-span-2" onClick={() => window.location.href = getAuthUrl("discord")}>
          <SimpleIcon icon={siDiscord} className="mr-2" />
          Discord
        </Button>
      </div>
    </div>
  );
}
