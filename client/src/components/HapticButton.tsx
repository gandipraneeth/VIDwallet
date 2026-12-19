import React, { ButtonHTMLAttributes } from "react";

interface HapticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  intensity?: "light" | "medium" | "heavy";
  animationScale?: number;
}

// Helper function to play haptic feedback
const playHapticFeedback = (intensity: "light" | "medium" | "heavy") => {
  // Check if the browser supports vibration API
  if ("vibrate" in navigator) {
    switch (intensity) {
      case "light":
        navigator.vibrate(10);
        break;
      case "medium":
        navigator.vibrate(20);
        break;
      case "heavy":
        navigator.vibrate([10, 10, 30]);
        break;
    }
  }
};

export function HapticButton({ 
  children, 
  className = "",
  intensity = "medium",
  animationScale = 0.97,
  onClick,
  ...props
}: HapticButtonProps) {
  
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    playHapticFeedback(intensity);
    onClick?.(e);
  };
  
  return (
    <button
      className={`${className} transform active:scale-${Math.floor(animationScale * 100)} transition-transform duration-100`}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
}