import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextType {
  showToast: (message: string, type: ToastType, duration?: number) => void;
  hideToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType>({
  showToast: () => {},
  hideToast: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Function to generate a simple ID
  const generateId = () => {
    return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
  };

  // Function to display a new toast
  const showToast = (message: string, type: ToastType = "info", duration = 3000) => {
    const id = generateId();
    const newToast = { id, message, type, duration };
    
    // Add the new toast to the array
    setToasts(prevToasts => [...prevToasts, newToast]);
    
    // Automatically remove the toast after the specified duration
    if (duration !== Infinity) {
      setTimeout(() => {
        hideToast(id);
      }, duration);
    }
    
    // Play sound effect for toast if needed
    playToastSound(type);
    
    return id;
  };

  // Function to hide a specific toast
  const hideToast = (id: string) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
  };
  
  // Play sound effect based on toast type
  const playToastSound = (type: ToastType) => {
    // Check if Web Audio API is supported
    if (typeof window !== 'undefined' && 'AudioContext' in window) {
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        // Different frequencies and durations for different toast types
        let frequency = 440; // A4 note
        let duration = 0.1;
        
        switch (type) {
          case 'success':
            frequency = 523.25; // C5 note
            duration = 0.15;
            break;
          case 'error':
            frequency = 196.00; // G3 note
            duration = 0.2;
            break;
          case 'warning':
            frequency = 329.63; // E4 note
            duration = 0.15;
            break;
          case 'info':
            frequency = 440; // A4 note
            duration = 0.1;
            break;
        }
        
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        
        gainNode.gain.value = 0.1; // Low volume
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
      } catch (e) {
        console.error('Failed to play toast sound:', e);
      }
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      <ToastContainer toasts={toasts} hideToast={hideToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

function Toast({ toast, onDismiss }: { toast: ToastMessage; onDismiss: () => void }) {
  const toastTypeClasses = {
    success: "bg-green-50 border-green-200 text-green-800",
    error: "bg-red-50 border-red-200 text-red-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
  };

  const iconClasses = {
    success: "ri-check-line bg-green-100 text-green-600",
    error: "ri-error-warning-line bg-red-100 text-red-600",
    warning: "ri-alert-line bg-yellow-100 text-yellow-600",
    info: "ri-information-line bg-blue-100 text-blue-600",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
      className={`w-full max-w-sm rounded-lg shadow-lg border py-3 px-4 mb-3 flex items-start ${toastTypeClasses[toast.type]}`}
      onClick={onDismiss}
    >
      <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 ${iconClasses[toast.type]}`}>
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium">
          {toast.message}
        </div>
      </div>
      <button 
        onClick={e => {
          e.stopPropagation();
          onDismiss();
        }}
        className="ml-3 text-gray-400 hover:text-gray-500 focus:outline-none"
      >
        <i className="ri-close-line"></i>
      </button>
    </motion.div>
  );
}

function ToastContainer({ 
  toasts, 
  hideToast 
}: { 
  toasts: ToastMessage[];
  hideToast: (id: string) => void;
}) {
  return (
    <div className="fixed bottom-0 right-0 p-4 w-full md:max-w-sm z-50 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <Toast
              toast={toast}
              onDismiss={() => hideToast(toast.id)}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}