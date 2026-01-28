import { cn } from "@/lib/utils";
import { useState } from "react";

export const BackgroundComponent = ({ children, className }) => {
  return (
    <div className={cn("min-h-screen w-full relative bg-white", className)}>
      {/* Soft Yellow Glow */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at center, #FFF991 0%, transparent 70%)
          `,
          opacity: 0.6,
          mixBlendMode: "multiply",
        }}
      />
      
      {/* Content Layer - ensures content is above background */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

// Alternative: Background with Zoop Money styling
export const ZoopBackgroundComponent = ({ children, className }) => {
  return (
    <div className={cn("min-h-screen w-full relative bg-background", className)}>
      {/* Soft Blue Glow - matches Zoop Money primary color */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at center, #4A90E2 0%, transparent 70%)
          `,
          opacity: 0.15,
          mixBlendMode: "multiply",
        }}
      />
      
      {/* Content Layer */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

// Original component name export for compatibility
export const Component = BackgroundComponent;
