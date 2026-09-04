"use client";

import type { ReactNode } from "react";
import { useSettingsStore } from "@/stores/settings-store";
import { Background } from "@/components/blocks/auth-background";
import { UnsplashBackground } from "@/components/blocks/auth-unsplash-background";
import { CustomBackground } from "@/components/blocks/auth-custom-background";

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  const { loginImageMode } = useSettingsStore();

  return (
    <main>
      <div className="grid h-dvh justify-center p-2 lg:grid-cols-2">
        {loginImageMode === "default" && <Background />}
        {loginImageMode === "unsplash" && <UnsplashBackground />}
        {loginImageMode === "custom" && <CustomBackground />}
        <div className="relative order-1 flex h-full">{children}</div>
      </div>
    </main>
  );
}
