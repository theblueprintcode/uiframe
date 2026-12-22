"use client";

import { useEffect, useState } from "react";
import { useSettingsStore } from "@/stores/settings-store";

export function UnsplashBackground() {
  const { unsplashQuery, carouselInterval } = useSettingsStore();
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const query = unsplashQuery || "technology";
        const response = await fetch(
          `https://api.unsplash.com/photos/random?query=${query}&client_id=Y5K7c-hM3p1b-1X1cZ3s5C7tZ8v9hM3p1b-1X1cZ3s5`,
        ); // Note: A real API key would be used here in production or via API route

        if (response.ok) {
          const data = await response.json();
          setImageUrl(data.urls.regular);
        } else {
          // Fallback image if rate limited
          setImageUrl(`https://source.unsplash.com/random/1920x1080/?${query}`);
        }
      } catch (e) {
        setImageUrl(`https://source.unsplash.com/random/1920x1080/?${unsplashQuery}`);
      }
    };

    fetchImage();
    const intervalId = setInterval(fetchImage, carouselInterval);

    return () => clearInterval(intervalId);
  }, [unsplashQuery, carouselInterval]);

  return (
    <div className="relative order-2 hidden h-full rounded-3xl lg:flex items-center justify-center overflow-hidden bg-slate-900">
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Unsplash Background"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
        />
      )}
      <div className="absolute inset-0 bg-black/20" /> {/* Overlay to ensure text readability if any */}
    </div>
  );
}
