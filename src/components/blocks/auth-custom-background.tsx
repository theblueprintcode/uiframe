"use client";

import { useEffect, useState } from "react";
import { useSettingsStore } from "@/stores/settings-store";

export function CustomBackground() {
  const { customImages, carouselInterval } = useSettingsStore();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (customImages.length <= 1) return;

    const intervalId = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % customImages.length);
    }, carouselInterval);

    return () => clearInterval(intervalId);
  }, [customImages.length, carouselInterval]);

  if (customImages.length === 0) {
    return (
      <div className="relative order-2 hidden h-full rounded-3xl lg:flex items-center justify-center overflow-hidden bg-slate-900">
        <p className="text-muted-foreground text-sm">No custom images uploaded yet.</p>
      </div>
    );
  }

  return (
    <div className="relative order-2 hidden h-full rounded-3xl lg:flex items-center justify-center overflow-hidden bg-slate-900">
      {customImages.map((img, index) => (
        <img 
          key={index}
          src={img} 
          alt={`Custom Background ${index + 1}`} 
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
            index === currentIndex ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-black/20" /> {/* Overlay */}
    </div>
  );
}
