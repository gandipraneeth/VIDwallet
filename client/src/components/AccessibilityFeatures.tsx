import { useState, useEffect } from "react";
import { HapticButton } from "./HapticButton";

interface AccessibilitySettings {
  fontSize: number;
  contrastMode: "normal" | "high-contrast";
  motionReduced: boolean;
  soundEnabled: boolean;
  screenReader: boolean;
  voiceCommands: boolean;
}

const defaultSettings: AccessibilitySettings = {
  fontSize: 1,
  contrastMode: "normal",
  motionReduced: false,
  soundEnabled: true,
  screenReader: false,
  voiceCommands: false
};

export default function AccessibilityFeatures() {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<AccessibilitySettings>(
    () => {
      // Load settings from localStorage if available
      const savedSettings = localStorage.getItem("accessibility-settings");
      return savedSettings ? JSON.parse(savedSettings) : defaultSettings;
    }
  );

  // Save settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem("accessibility-settings", JSON.stringify(settings));
    
    // Apply settings to the document
    document.documentElement.style.fontSize = `${settings.fontSize}rem`;
    
    if (settings.contrastMode === "high-contrast") {
      document.documentElement.classList.add("high-contrast");
    } else {
      document.documentElement.classList.remove("high-contrast");
    }
    
    if (settings.motionReduced) {
      document.documentElement.classList.add("reduce-motion");
    } else {
      document.documentElement.classList.remove("reduce-motion");
    }
  }, [settings]);

  const updateSetting = <K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="relative">
      <HapticButton
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-700/30"
        intensity="light"
      >
        <i className="ri-settings-3-line text-xl"></i>
      </HapticButton>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg p-4 z-50 border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-800">Accessibility</h3>
            <HapticButton 
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-700"
              intensity="light"
            >
              <i className="ri-close-line text-xl"></i>
            </HapticButton>
          </div>
          
          <div className="space-y-4">
            {/* Font Size */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Font Size
              </label>
              <div className="flex items-center space-x-2">
                <HapticButton
                  onClick={() => updateSetting("fontSize", Math.max(0.8, settings.fontSize - 0.1))}
                  className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center"
                  disabled={settings.fontSize <= 0.8}
                  intensity="light"
                >
                  <i className="ri-subtract-line"></i>
                </HapticButton>
                
                <div className="flex-1 h-2 bg-gray-200 rounded-full relative">
                  <div 
                    className="absolute h-2 bg-primary-500 rounded-full"
                    style={{ width: `${((settings.fontSize - 0.8) / 0.8) * 100}%` }}
                  ></div>
                </div>
                
                <HapticButton
                  onClick={() => updateSetting("fontSize", Math.min(1.6, settings.fontSize + 0.1))}
                  className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center"
                  disabled={settings.fontSize >= 1.6}
                  intensity="light"
                >
                  <i className="ri-add-line"></i>
                </HapticButton>
              </div>
              <div className="text-xs text-gray-500 mt-1 text-center">
                {settings.fontSize === 1 
                  ? "Normal" 
                  : settings.fontSize < 1 
                    ? "Smaller" 
                    : settings.fontSize < 1.3 
                      ? "Larger" 
                      : "Largest"}
              </div>
            </div>
            
            {/* Contrast Mode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contrast Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <HapticButton
                  onClick={() => updateSetting("contrastMode", "normal")}
                  className={`py-2 px-3 rounded text-center text-sm ${
                    settings.contrastMode === "normal" 
                      ? "bg-primary-500 text-white" 
                      : "bg-gray-100 text-gray-800"
                  }`}
                  intensity="light"
                >
                  Normal
                </HapticButton>
                <HapticButton
                  onClick={() => updateSetting("contrastMode", "high-contrast")}
                  className={`py-2 px-3 rounded text-center text-sm ${
                    settings.contrastMode === "high-contrast" 
                      ? "bg-primary-500 text-white" 
                      : "bg-gray-100 text-gray-800"
                  }`}
                  intensity="light"
                >
                  High Contrast
                </HapticButton>
              </div>
            </div>
            
            {/* Motion */}
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.motionReduced}
                  onChange={e => updateSetting("motionReduced", e.target.checked)}
                  className="rounded border-gray-300 text-primary-500 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Reduce Motion</span>
              </label>
            </div>
            
            {/* Sound */}
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={e => updateSetting("soundEnabled", e.target.checked)}
                  className="rounded border-gray-300 text-primary-500 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Enable Sound Effects</span>
              </label>
            </div>
            
            {/* Screen Reader - future implementation */}
            <div className="opacity-50">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.screenReader}
                  onChange={e => updateSetting("screenReader", e.target.checked)}
                  disabled
                  className="rounded border-gray-300 text-primary-500 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Screen Reader Compatible (Coming Soon)</span>
              </label>
            </div>
            
            {/* Voice Commands - future implementation */}
            <div className="opacity-50">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.voiceCommands}
                  onChange={e => updateSetting("voiceCommands", e.target.checked)}
                  disabled
                  className="rounded border-gray-300 text-primary-500 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Voice Commands (Coming Soon)</span>
              </label>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              These settings are saved automatically and will be remembered the next time you use the app.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}