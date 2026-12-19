import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HapticButton } from "./HapticButton";

// Define the onboarding steps
interface OnboardingStep {
  title: string;
  description: string;
  image?: string;
  icon?: string;
  position?: "top" | "right" | "bottom" | "left" | "center";
  targetElement?: string; // CSS selector for element to highlight
}

const onboardingSteps: OnboardingStep[] = [
  {
    title: "Welcome to VID",
    description: "Your new digital wallet for quick and secure payments in the USA.",
    icon: "ri-wallet-3-line",
    position: "center"
  },
  {
    title: "Send Money Fast",
    description: "Use the Quick Send feature to transfer money instantly to friends and family.",
    icon: "ri-send-plane-fill",
    targetElement: ".quick-send-button",
    position: "bottom"
  },
  {
    title: "Track Your Spending",
    description: "View your transaction history and manage your budget with ease.",
    icon: "ri-line-chart-line",
    targetElement: ".transactions-button",
    position: "right"
  },
  {
    title: "Claim Daily Rewards",
    description: "Complete transactions to earn rewards every day and build your streak.",
    icon: "ri-gift-line",
    targetElement: ".daily-rewards-section",
    position: "top"
  },
  {
    title: "Round-Up Savings",
    description: "Automatically save the spare change from your transactions to reach your goals faster.",
    icon: "ri-coins-line",
    targetElement: ".roundup-savings-section",
    position: "top"
  }
];

// Storage key for onboarding completion
const ONBOARDING_COMPLETED_KEY = "vid-onboarding-completed";

// Hook to check if onboarding should be shown
export function useOnboarding() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  useEffect(() => {
    // Check if this is the first visit
    const onboardingCompleted = localStorage.getItem(ONBOARDING_COMPLETED_KEY);
    
    if (!onboardingCompleted) {
      setShowOnboarding(true);
    }
  }, []);
  
  const completeOnboarding = () => {
    localStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
    setShowOnboarding(false);
  };
  
  const resetOnboarding = () => {
    localStorage.removeItem(ONBOARDING_COMPLETED_KEY);
    setShowOnboarding(true);
  };
  
  return {
    showOnboarding,
    completeOnboarding,
    resetOnboarding
  };
}

// Main Onboarding component
export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  
  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsVisible(false);
      setTimeout(onComplete, 300);
    }
  };
  
  const handleSkip = () => {
    setIsVisible(false);
    setTimeout(onComplete, 300);
  };
  
  const step = onboardingSteps[currentStep];
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
            className="bg-white rounded-xl p-5 max-w-xs mx-auto text-center shadow-2xl"
          >
            <div className="w-20 h-20 rounded-full bg-primary-100 mx-auto mb-4 flex items-center justify-center">
              {step.image ? (
                <img src={step.image} alt={step.title} className="max-h-full rounded-full" />
              ) : (
                <i className={`${step.icon || "ri-lightbulb-line"} text-4xl text-primary-500`}></i>
              )}
            </div>
            
            <h2 className="text-xl font-bold mb-2">{step.title}</h2>
            <p className="text-gray-600 mb-6">{step.description}</p>
            
            <div className="flex justify-between items-center">
              <div className="flex space-x-1">
                {onboardingSteps.map((_, index) => (
                  <div 
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      index === currentStep ? "bg-primary-500" : "bg-gray-300"
                    }`}
                  ></div>
                ))}
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={handleSkip}
                  className="px-3 py-1 text-gray-500 text-sm"
                >
                  Skip
                </button>
                <HapticButton
                  onClick={handleNext}
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg"
                  intensity="light"
                >
                  {currentStep < onboardingSteps.length - 1 ? "Next" : "Get Started"}
                </HapticButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}