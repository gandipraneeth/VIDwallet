import { motion } from "framer-motion";

interface SecurityIndicatorProps {
  transactionAmount?: number;
  securityLevel?: "standard" | "verified" | "enhanced";
}

export function SecurityIndicator({ 
  transactionAmount = 0,
  securityLevel = "standard"
}: SecurityIndicatorProps) {
  
  // Define security levels
  const securityLevels = {
    standard: {
      color: "bg-yellow-500",
      icon: "ri-shield-line",
      text: "Standard",
      description: "Basic protection for everyday transactions."
    },
    verified: {
      color: "bg-blue-500",
      icon: "ri-shield-check-line",
      text: "Verified",
      description: "Enhanced protection with verified merchant and device."
    },
    enhanced: {
      color: "bg-green-500",
      icon: "ri-shield-keyhole-line",
      text: "Enhanced",
      description: "Maximum protection with biometric verification and encryption."
    }
  };
  
  // Determine security level based on amount if not explicitly provided
  let effectiveLevel = securityLevel;
  if (!securityLevel && transactionAmount) {
    if (transactionAmount > 1000) {
      effectiveLevel = "enhanced";
    } else if (transactionAmount > 100) {
      effectiveLevel = "verified";
    } else {
      effectiveLevel = "standard";
    }
  }
  
  const security = securityLevels[effectiveLevel];
  
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-gray-100">
      <motion.div 
        className={`w-3 h-3 rounded-full ${security.color}`}
        initial={{ scale: 0.8, opacity: 0.5 }}
        animate={{ scale: [0.8, 1.1, 1], opacity: [0.5, 1, 0.8] }}
        transition={{ 
          duration: 2, 
          repeat: Infinity, 
          repeatType: "reverse" 
        }}
      />
      <span className="text-xs font-medium text-gray-700">
        {security.text}
      </span>
    </div>
  );
}