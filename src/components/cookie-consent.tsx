"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) {
      setShow(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("cookie_consent", "accepted");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background p-4 shadow-lg sm:p-6">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="text-sm text-muted-foreground">
          We use HTTP-only cookies to securely manage your session and authentication state. 
          By continuing to use this application, you consent to our use of cookies.
        </div>
        <div className="flex shrink-0 gap-2">
          <Button onClick={accept} size="sm">
            Accept Cookies
          </Button>
        </div>
      </div>
    </div>
  );
}
