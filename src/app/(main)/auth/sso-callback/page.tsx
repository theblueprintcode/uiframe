"use client";

import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { Loader2 } from "lucide-react";

import { useAuthStore } from "@/stores/auth-store";

/**
 * Landing page for a completed SSO redirect.
 *
 * The engine has already validated the provider assertion and set the httpOnly
 * refresh cookie. No token is ever placed in the URL, so this page trades the
 * cookie for an access token through the normal refresh endpoint -- the same
 * path a returning user takes. From here on the session is an ordinary JWT
 * session, indistinguishable from a password login.
 */
export default function SsoCallbackPage() {
  const router = useRouter();
  const refresh = useAuthStore((state) => state.refresh);
  const [failed, setFailed] = useState(false);
  // React runs effects twice in dev StrictMode; the refresh endpoint rotates
  // the token, so a second call would consume the freshly issued one.
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    void (async () => {
      const ok = await refresh();

      if (ok) {
        router.replace("/dashboard");
      } else {
        setFailed(true);
        router.replace("/auth/login?error=Could+not+complete+SSO+sign-in.");
      }
    })();
  }, [refresh, router]);

  return (
    <div className="mx-auto flex w-full flex-col items-center justify-center space-y-4 sm:w-[350px]">
      {!failed && <Loader2 className="size-6 animate-spin text-muted-foreground" />}
      <p className="text-muted-foreground text-sm">
        {failed ? "Redirecting you back to login…" : "Completing sign-in…"}
      </p>
    </div>
  );
}
