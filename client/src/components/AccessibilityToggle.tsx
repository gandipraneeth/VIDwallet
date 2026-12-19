import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Store accessibility preferences in local storage
const STORAGE_KEY = "vid-accessibility-prefs";

export interface AccessibilityPreferences {
  highContrast: boolean;
  fontSize: number; // 1 = default, 1.2 = large, 1.4 = extra large
  reducedMotion: boolean;
}

const defaultPreferences: AccessibilityPreferences = {
  highContrast: false,
  fontSize: 1,
  reducedMotion: false,
};

export function useAccessibilityPreferences() {
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(defaultPreferences);

  // Load preferences on mount
  useEffect(() => {
    const storedPrefs = localStorage.getItem(STORAGE_KEY);
    if (storedPrefs) {
      try {
        const parsedPrefs = JSON.parse(storedPrefs);
        setPreferences(parsedPrefs);
        applyPreferences(parsedPrefs);
      } catch (e) {
        console.error("Failed to parse accessibility preferences", e);
      }
    }
  }, []);

  const updatePreferences = (newPrefs: Partial<AccessibilityPreferences>) => {
    const updatedPrefs = { ...preferences, ...newPrefs };
    setPreferences(updatedPrefs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPrefs));
    applyPreferences(updatedPrefs);
  };

  // Apply preferences to document
  const applyPreferences = (prefs: AccessibilityPreferences) => {
    // Apply high contrast
    document.documentElement.classList.toggle("high-contrast", prefs.highContrast);
    
    // Apply font size
    document.documentElement.style.fontSize = `${prefs.fontSize * 100}%`;
    
    // Apply reduced motion
    document.documentElement.classList.toggle("reduced-motion", prefs.reducedMotion);
  };

  return {
    preferences,
    updatePreferences,
  };
}

export function AccessibilityToggle() {
  const [isOpen, setIsOpen] = useState(false);
  const { preferences, updatePreferences } = useAccessibilityPreferences();
  
  return (
    <div className="fixed bottom-20 right-4 z-50">
      <motion.button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shadow-lg"
        whileTap={{ scale: 0.95 }}
        aria-label="Accessibility Options"
      >
        <i className="ri-eye-line text-xl"></i>
      </motion.button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-14 right-0 bg-white rounded-lg shadow-xl p-4 w-64 border border-gray-200"
          >
            <h4 className="font-bold mb-3">Accessibility Options</h4>
            
            <div className="space-y-4">
              <div>
                <label className="flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={preferences.highContrast} 
                    onChange={e => updatePreferences({ highContrast: e.target.checked })}
                    className="mr-2 h-4 w-4"
                  />
                  <span>High Contrast Mode</span>
                </label>
              </div>
              
              <div>
                <label className="flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={preferences.reducedMotion} 
                    onChange={e => updatePreferences({ reducedMotion: e.target.checked })}
                    className="mr-2 h-4 w-4"
                  />
                  <span>Reduce Motion</span>
                </label>
              </div>
              
              <div>
                <label className="block mb-2">Text Size</label>
                <div className="flex space-x-2">
                  {[
                    { size: 1, label: 'A' },
                    { size: 1.2, label: 'A+' },
                    { size: 1.4, label: 'A++' }
                  ].map(option => (
                    <button
                      key={option.size}
                      onClick={() => updatePreferences({ fontSize: option.size })}
                      className={`px-3 py-1 rounded-full ${
                        preferences.fontSize === option.size 
                          ? 'bg-primary-100 text-primary-600' 
                          : 'bg-gray-100'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}