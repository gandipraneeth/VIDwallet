import React, { memo, useCallback } from "react";
import { useLocation } from "wouter";

// Memoized tab item component for better performance
const TabItem = memo(({ path, isActive, icon, label, isCenter = false }: { 
  path: string; 
  isActive: boolean; 
  icon: string; 
  label: string; 
  isCenter?: boolean;
}) => {
  const [, setLocation] = useLocation();
  
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setLocation(path);
  }, [path, setLocation]);
  
  // Center tab button style
  if (isCenter) {
    return (
      <a 
        href={path}
        onClick={handleClick}
        className="flex flex-col items-center justify-center min-w-11 min-h-11 px-1"
        aria-label={label}
      >
        <div className="bg-black w-12 h-12 flex items-center justify-center rounded-full text-white -mt-5">
          <i className={`${icon} text-xl`}></i>
        </div>
        <span className={`text-xs mt-1 ${isActive ? "text-black" : "text-gray-500"}`}>
          {label}
        </span>
      </a>
    );
  }
  
  // Regular tab button style
  return (
    <a 
      href={path}
      onClick={handleClick}
      className={`flex flex-col items-center justify-center min-w-11 min-h-11 px-1 ${isActive ? "text-black" : "text-gray-500"}`}
      aria-label={label}
    >
      <i className={`${icon} text-xl`}></i>
      <span className="text-xs mt-1">{label}</span>
    </a>
  );
});

function SimpleNavigation() {
  const [location] = useLocation();

  // Determine active tab
  const isHome = location === "/";
  const isMerchants = location === "/merchants" || location.startsWith("/merchant/");
  const isScan = location === "/scan";
  const isFeatures = location === "/features";
  const isProfile = location === "/profile";

  // Define tabs for easy modification
  const tabs = [
    { path: "/", icon: "ri-home-5-line", label: "Home", isActive: isHome },
    { path: "/merchants", icon: "ri-store-2-line", label: "Merchants", isActive: isMerchants },
    { path: "/scan", icon: "ri-qr-scan-line", label: "Scan", isActive: isScan, isCenter: true },
    { path: "/features", icon: "ri-apps-2-line", label: "Features", isActive: isFeatures },
    { path: "/profile", icon: "ri-user-3-line", label: "Profile", isActive: isProfile }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 pb-safe z-50">
      <div className="w-full max-w-md md:max-w-2xl lg:max-w-4xl xl:max-w-5xl mx-auto px-4 flex justify-between">
        {tabs.map((tab) => (
          <TabItem 
            key={tab.path}
            path={tab.path}
            icon={tab.icon}
            label={tab.label}
            isActive={tab.isActive}
            isCenter={tab.isCenter}
          />
        ))}
      </div>
    </nav>
  );
}

// Export memoized component to prevent unnecessary re-renders
export default memo(SimpleNavigation);