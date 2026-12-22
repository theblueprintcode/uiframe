import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type LoginImageMode = "default" | "unsplash" | "custom";

interface SettingsState {
  // General
  appName: string;
  appLogo: string | null;
  supportEmail: string;

  // Appearance
  theme: "light" | "dark" | "system";
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  borderRadius: number;

  // Login Screen
  loginImageMode: LoginImageMode;
  glitchSpeed: number; // For brand grid
  loopPauseDuration: number; // For brand grid
  binaryText: string; // For brand grid
  unsplashQuery: string; // For unsplash
  customImages: string[]; // For custom
  carouselInterval: number; // For unsplash & custom

  // Actions
  setAppName: (name: string) => void;
  setAppLogo: (logoBase64: string | null) => void;
  setSupportEmail: (email: string) => void;

  setTheme: (theme: "light" | "dark" | "system") => void;
  setPrimaryColor: (color: string) => void;
  setSecondaryColor: (color: string) => void;
  setAccentColor: (color: string) => void;
  setColors: (colors: { primary: string; secondary: string; accent: string }) => void;
  setBorderRadius: (radius: number) => void;

  setLoginImageMode: (mode: LoginImageMode) => void;
  setGlitchSpeed: (speed: number) => void;
  setLoopPauseDuration: (duration: number) => void;
  setBinaryText: (text: string) => void;
  setUnsplashQuery: (query: string) => void;
  setCustomImages: (images: string[]) => void;
  setCarouselInterval: (interval: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // Defaults
      appName: "TheBlueprintCode",
      appLogo: null, // Will use default config logo if null
      supportEmail: "support@theblueprintcode.com",

      theme: "light",
      primaryColor: "#0041BA",
      secondaryColor: "#1E293B",
      accentColor: "#38BDF8",
      borderRadius: 0.5,

      loginImageMode: "default",
      glitchSpeed: 70,
      loopPauseDuration: 5000,
      binaryText: "code",
      unsplashQuery: "technology,abstract",
      customImages: [],
      carouselInterval: 10000,

      // Actions
      setAppName: (name) => set({ appName: name }),
      setAppLogo: (logoBase64) => set({ appLogo: logoBase64 }),
      setSupportEmail: (email) => set({ supportEmail: email }),

      setTheme: (theme) => set({ theme }),
      setPrimaryColor: (primaryColor) => set({ primaryColor }),
      setSecondaryColor: (secondaryColor) => set({ secondaryColor }),
      setAccentColor: (accentColor) => set({ accentColor }),
      setColors: (colors) =>
        set({ primaryColor: colors.primary, secondaryColor: colors.secondary, accentColor: colors.accent }),
      setBorderRadius: (borderRadius) => set({ borderRadius }),

      setLoginImageMode: (loginImageMode) => set({ loginImageMode }),
      setGlitchSpeed: (glitchSpeed) => set({ glitchSpeed }),
      setLoopPauseDuration: (loopPauseDuration) => set({ loopPauseDuration }),
      setBinaryText: (binaryText) => set({ binaryText }),
      setUnsplashQuery: (unsplashQuery) => set({ unsplashQuery }),
      setCustomImages: (customImages) => set({ customImages }),
      setCarouselInterval: (carouselInterval) => set({ carouselInterval }),
    }),
    {
      name: "theblueprintcode-settings",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
