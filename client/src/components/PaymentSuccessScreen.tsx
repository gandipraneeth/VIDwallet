import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface PaymentSuccessScreenProps {
  amount: string;
  recipient: {
    name: string;
    upiId: string;
    avatar: string;
  };
  transactionId?: string;
  note?: string;
}

export default function PaymentSuccessScreen({
  amount,
  recipient,
  transactionId = "TX" + Math.floor(Math.random() * 10000000),
  note
}: PaymentSuccessScreenProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [shareStatus, setShareStatus] = useState<"ready" | "sharing" | "shared">("ready");
  
  useEffect(() => {
    // Simple animation elements for success celebration
    const particles: HTMLDivElement[] = [];
    
    // Create simulated confetti without a library
    for (let i = 0; i < 50; i++) {
      const particle = document.createElement('div');
      
      // Style the particle
      particle.style.position = 'fixed';
      particle.style.width = `${Math.random() * 10 + 5}px`;
      particle.style.height = `${Math.random() * 10 + 5}px`;
      particle.style.backgroundColor = ['#FFC700', '#FF0058', '#2E7CF6', '#B3FF00', '#F94449', '#8F44FD'][
        Math.floor(Math.random() * 6)
      ];
      particle.style.borderRadius = '50%';
      particle.style.zIndex = '100';
      
      // Initial position at the top
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 20}%`;
      
      // Random animation
      particle.style.animation = `fall ${Math.random() * 2 + 1}s linear forwards`;
      document.body.appendChild(particle);
      particles.push(particle);
    }
    
    // Create @keyframes dynamically
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fall {
        0% {
          transform: translateY(-20px) rotate(0deg);
          opacity: 1;
        }
        100% {
          transform: translateY(100vh) rotate(360deg);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
    
    // Cleanup
    return () => {
      particles.forEach(p => p.remove());
      style.remove();
    };
  }, []);
  
  const handleShare = async () => {
    try {
      setShareStatus("sharing");
      
      // Prepare share data
      const shareData = {
        title: "VID Payment Receipt",
        text: `Receipt for payment of $${amount} to ${recipient.name} (${recipient.upiId})\nTransaction ID: ${transactionId}\nDate: ${new Date().toLocaleString()}${note ? `\nNote: ${note}` : ''}`,
        // In a real app, we would generate and share an actual image URL
        // url: "https://vid-payment-app.com/receipt/" + transactionId,
      };
      
      // Check if Web Share API is supported
      if (navigator.share) {
        await navigator.share(shareData);
        setShareStatus("shared");
        toast({
          title: "Receipt Shared",
          description: "The payment receipt has been shared successfully",
        });
      } else {
        // Fallback for browsers that don't support the Web Share API
        // Copy to clipboard
        await navigator.clipboard.writeText(shareData.text);
        setShareStatus("shared");
        toast({
          title: "Receipt Copied to Clipboard",
          description: "Your browser doesn't support sharing, but the receipt details were copied to your clipboard",
        });
      }
    } catch (error) {
      console.error("Error sharing:", error);
      toast({
        title: "Sharing Failed",
        description: "Could not share the receipt. Try again later.",
        variant: "destructive",
      });
      setShareStatus("ready");
    }
  };
  
  const formattedDate = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white text-gray-900 rounded-2xl max-w-sm w-[calc(100%-2rem)] mx-4 overflow-hidden"
      >
        <div className="p-4 border-b border-gray-200 flex items-center">
          <button 
            onClick={() => setLocation("/")} 
            className="mr-3 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors shadow-sm"
          >
            <i className="ri-arrow-left-line text-2xl text-gray-800"></i>
          </button>
          <h3 className="text-xl font-bold text-center flex-1 mr-10">Payment Receipt</h3>
        </div>
        <div className="pt-6 pb-4 px-4 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-10 w-10 text-green-600" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M5 13l4 4L19 7" 
                />
              </svg>
            </div>
          </div>
          
          <h2 className="text-xl font-bold mb-1">Payment Successful!</h2>
          <p className="text-gray-500 text-sm">Transaction ID: {transactionId}</p>
          
          <div className="my-6">
            <div className="text-3xl font-bold">${amount}</div>
            <p className="text-sm text-gray-500">has been sent to</p>
          </div>
          
          <div className="flex items-center justify-center mb-4">
            <div className="mr-3">
              <div className="w-12 h-12 rounded-full overflow-hidden">
                <img 
                  src={recipient.avatar} 
                  alt={recipient.name} 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="text-left">
              <p className="font-medium">{recipient.name}</p>
              <p className="text-sm text-gray-500">{recipient.upiId}</p>
            </div>
          </div>
          
          {note && (
            <div className="bg-gray-100 p-3 rounded-lg my-4 text-sm">
              <p className="font-medium mb-1">Note</p>
              <p className="text-gray-700">{note}</p>
            </div>
          )}
          
          <div className="text-xs text-gray-500 mt-4">
            {formattedDate}
          </div>
        </div>
        
        <div className="border-t border-gray-200 p-4 space-y-3">
          <button 
            onClick={handleShare}
            disabled={shareStatus === "sharing"}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium flex items-center justify-center"
          >
            {shareStatus === "sharing" ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sharing...
              </>
            ) : shareStatus === "shared" ? (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Shared
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share Receipt
              </>
            )}
          </button>
          
          <button 
            onClick={() => setLocation("/transactions")}
            className="w-full bg-gray-100 text-gray-800 py-3 rounded-lg font-medium flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            View Transaction History
          </button>
          
          <button 
            onClick={() => setLocation("/")}
            className="w-full bg-black text-white py-3 rounded-lg font-medium"
          >
            Back to Home
          </button>
        </div>
      </motion.div>
    </div>
  );
}