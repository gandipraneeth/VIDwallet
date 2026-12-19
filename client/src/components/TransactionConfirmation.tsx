import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TransactionConfirmationProps {
  show: boolean;
  amount: number;
  type: "credit" | "debit" | "transfer";
  message?: string;
  onComplete?: () => void;
}

export default function TransactionConfirmation({
  show,
  amount,
  type,
  message = "Transaction Complete",
  onComplete
}: TransactionConfirmationProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        if (onComplete) onComplete();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  // Define colors based on transaction type
  const getColors = () => {
    switch (type) {
      case "credit":
        return {
          bg: "bg-green-50",
          border: "border-green-200",
          text: "text-green-600",
          iconBg: "bg-green-100",
          icon: "+"
        };
      case "debit":
        return {
          bg: "bg-orange-50",
          border: "border-orange-200",
          text: "text-orange-600",
          iconBg: "bg-orange-100",
          icon: "-"
        };
      case "transfer":
        return {
          bg: "bg-blue-50",
          border: "border-blue-200",
          text: "text-blue-600",
          iconBg: "bg-blue-100",
          icon: "→"
        };
      default:
        return {
          bg: "bg-blue-50",
          border: "border-blue-200",
          text: "text-blue-600",
          iconBg: "bg-blue-100",
          icon: "✓"
        };
    }
  };

  const colors = getColors();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div 
          className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`w-64 p-4 rounded-lg shadow-lg ${colors.bg} border ${colors.border} pointer-events-auto`}
            initial={{ scale: 0.8, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 20, opacity: 0 }}
            transition={{ 
              type: "spring", 
              damping: 25, 
              stiffness: 300,
              duration: 0.3 
            }}
          >
            <div className="flex items-center">
              <motion.div 
                className={`w-10 h-10 rounded-full ${colors.iconBg} flex items-center justify-center mr-3 ${colors.text} font-bold text-xl`}
                initial={{ scale: 0.5, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  type: "spring", 
                  delay: 0.1,
                  damping: 12 
                }}
              >
                {colors.icon}
              </motion.div>

              <div>
                <motion.div
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <p className="font-semibold">{message}</p>
                  <p className={`${colors.text} font-bold`}>
                    ${Math.abs(amount).toFixed(2)}
                  </p>
                </motion.div>
              </div>
            </div>

            {/* Animated progress bar */}
            <div className="w-full h-1 bg-gray-200 rounded-full mt-3 overflow-hidden">
              <motion.div
                className={`h-full ${type === "credit" ? "bg-green-500" : type === "debit" ? "bg-orange-500" : "bg-blue-500"}`}
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.3 }}
              />
            </div>
          </motion.div>

          {/* Background particles */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                className={`absolute w-2 h-2 rounded-full ${
                  type === "credit" ? "bg-green-400" : 
                  type === "debit" ? "bg-orange-400" : "bg-blue-400"
                }`}
                initial={{ 
                  x: "50%", 
                  y: "50%", 
                  scale: 0,
                  opacity: 0.8 
                }}
                animate={{ 
                  x: `${50 + (Math.random() * 30 - 15)}%`,
                  y: `${50 + (Math.random() * 40 - 20)}%`, 
                  scale: Math.random() * 2,
                  opacity: 0
                }}
                transition={{ 
                  duration: 1 + Math.random(), 
                  delay: Math.random() * 0.3,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}