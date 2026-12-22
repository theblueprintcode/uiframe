"use client";

import { useEffect, useState, useRef } from "react";
import { useSettingsStore } from "@/stores/settings-store";

// Helper to convert string to binary array
const textToBinaryArray = (text: string): string[] => {
  return text.split("").map((char) => {
    return char.charCodeAt(0).toString(2).padStart(8, "0");
  });
};

export function Background() {
  const { glitchSpeed, loopPauseDuration, binaryText, primaryColor } = useSettingsStore();

  const [displayText, setDisplayText] = useState<string[]>([]);
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let intervalId: NodeJS.Timeout;

    const binaryRows = textToBinaryArray(binaryText || "code");

    const runAnimation = () => {
      let iteration = 0;
      const maxIterations = 30; // Total frames of animation

      intervalId = setInterval(() => {
        if (iteration >= maxIterations) {
          clearInterval(intervalId);
          setDisplayText(binaryRows);
          // Pause, then restart the animation
          timeoutId = setTimeout(runAnimation, loopPauseDuration);
          return;
        }

        const newRows = binaryRows.map((row, rowIndex) => {
          return row
            .split("")
            .map((char, colIndex) => {
              // Resolve characters column by column
              if (iteration > colIndex * 3) {
                return char;
              }
              return Math.random() > 0.5 ? "1" : "0";
            })
            .join("");
        });

        setDisplayText(newRows);
        iteration++;
      }, glitchSpeed);
    };

    runAnimation();

    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseLeave = () => {
    // Move the glow off-screen when mouse leaves
    setMousePos({ x: -1000, y: -1000 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative order-2 hidden h-full rounded-3xl lg:flex flex-col overflow-hidden isolate"
      style={{ backgroundColor: primaryColor }}
    >
      {/* Background Layer: Base Grid */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.15) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.15) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Background Layer: Shining Grid on Hover */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.8) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.8) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
          WebkitMaskImage: `radial-gradient(200px circle at ${mousePos.x}px ${mousePos.y}px, black 0%, transparent 100%)`,
          maskImage: `radial-gradient(200px circle at ${mousePos.x}px ${mousePos.y}px, black 0%, transparent 100%)`,
        }}
      />

      {/* Main Foreground Container */}
      <div className="relative z-10 flex flex-col justify-between w-full h-full p-10 pointer-events-none">
        {/* Top Spacer to keep binary text centered */}
        <div className="flex-1" />

        {/* Foreground Layer: Centered Binary Text */}
        <div className="flex flex-col items-center justify-center font-mono text-white font-bold shrink-0">
          {displayText.map((row, rowIndex) => (
            <div key={rowIndex} className="flex">
              {row.split("").map((char, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className="relative flex items-center justify-center w-6 h-12 sm:w-8 sm:h-16 md:w-10 md:h-20 lg:w-12 lg:h-24 text-2xl sm:text-3xl md:text-5xl"
                >
                  <span>{char}</span>
                  {char === "0" && (
                    <span className="absolute flex items-center justify-center text-[0.3em] opacity-80">●</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom Text Content (Restructured with Flex) */}
        <div className="flex-1 flex flex-col justify-end">
          <div className="flex w-full justify-between gap-6 drop-shadow-md">
            <div className="flex-1 space-y-1 text-white backdrop-blur-sm bg-white/10 p-6 rounded-2xl border border-white/20">
              <h2 className="font-medium text-lg">Ready to launch?</h2>
              <p className="text-sm text-blue-100">
                Clone the repo, install dependencies, and your dashboard is live in minutes.
              </p>
            </div>
            <div className="flex-1 space-y-1 text-white backdrop-blur-sm bg-white/10 p-6 rounded-2xl border border-white/20">
              <h2 className="font-medium text-lg">Need help?</h2>
              <p className="text-sm text-blue-100">
                Check out the docs or open an issue on GitHub, community support is just a click away.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
