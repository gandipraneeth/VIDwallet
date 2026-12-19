import React from 'react';
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SimpleThemeToggle() {
  const [isDark, setIsDark] = React.useState(() => {
    if (typeof window !== 'undefined') {
      // Check if we have a saved preference
      const savedTheme = localStorage.getItem('vid-theme');
      if (savedTheme) return savedTheme === 'dark';
      
      // If no saved preference, check for system preference
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    
    // Default to dark for SSR
    return true;
  });

  const toggleTheme = () => {
    console.log('Toggle clicked, current isDark:', isDark);
    setIsDark(prev => {
      const newIsDark = !prev;
      const newTheme = newIsDark ? 'dark' : 'light';
      
      // Update the HTML class
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(newTheme);
      
      // Save preference
      localStorage.setItem('vid-theme', newTheme);
      
      console.log('Switched to:', newTheme);
      return newIsDark;
    });
  };

  return (
    <div className="flex items-center justify-between w-full py-2">
      <div className="flex flex-col">
        <h3 className="text-base font-medium">Dark Mode</h3>
        <p className="text-sm text-muted-foreground">Toggle between light and dark theme</p>
      </div>
      <div className="flex items-center">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          className={`transition-all duration-200 ease-in-out ${
            isDark ? "bg-sovereign-gold/20" : "bg-imperial-indigo/10"
          }`}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? (
            <Sun className="h-5 w-5 text-sovereign-gold transition-all rotate-0 scale-100" />
          ) : (
            <Moon className="h-5 w-5 text-imperial-indigo transition-all rotate-0 scale-100" />
          )}
        </Button>
      </div>
    </div>
  );
}