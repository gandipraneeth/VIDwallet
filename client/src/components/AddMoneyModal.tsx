import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface AddMoneyModalProps {
  onClose: () => void;
  onSuccess: (amount: number) => void;
}

export default function AddMoneyModal({ onClose, onSuccess }: AddMoneyModalProps) {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "bank" | "upi">("card");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  
  const handleAddMoney = () => {
    // Basic validation
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid amount greater than 0",
        variant: "destructive",
      });
      return;
    }
    
    // Simulate processing
    setIsProcessing(true);
    
    // Simulate API call delay
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess(Number(amount));
      
      // Show success message
      toast({
        title: "Money Added Successfully",
        description: `$${amount} has been added to your wallet`,
      });
      
      // Close modal
      onClose();
    }, 1500);
  };
  
  const paymentMethods = [
    { id: "card", name: "Credit/Debit Card", icon: "ri-bank-card-line" },
    { id: "bank", name: "Bank Transfer", icon: "ri-bank-line" },
    { id: "upi", name: "UPI", icon: "ri-qr-code-line" },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white text-gray-900 rounded-2xl max-w-md w-[calc(100%-2rem)] m-4 max-h-[90vh] max-h-[90dvh] overflow-y-auto"
      >
        <div className="p-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-lg font-bold">Add Money to Wallet</h3>
          <button onClick={onClose} aria-label="Close" className="text-gray-500 hover:text-gray-700 min-w-11 min-h-11 inline-flex items-center justify-center">
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>
        
        <div className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Enter Amount</label>
            <div className="relative mt-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-lg">$</span>
              </div>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 pr-3 py-3 text-xl border-gray-300 rounded-lg"
                placeholder="0.00"
                autoFocus
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">Select Payment Method</label>
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <div 
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id as any)}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    paymentMethod === method.id 
                      ? "border-blue-500 bg-blue-50" 
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                    paymentMethod === method.id 
                      ? "bg-blue-100 text-blue-600" 
                      : "bg-gray-100 text-gray-600"
                  }`}>
                    <i className={method.icon}></i>
                  </div>
                  <div>
                    <h4 className="font-medium">{method.name}</h4>
                  </div>
                  <div className="ml-auto">
                    <div className={`w-5 h-5 rounded-full border ${
                      paymentMethod === method.id 
                        ? "border-blue-500 bg-blue-500" 
                        : "border-gray-300"
                    } flex items-center justify-center`}>
                      {paymentMethod === method.id && (
                        <div className="w-3 h-3 rounded-full bg-white"></div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <button
            onClick={handleAddMoney}
            disabled={isProcessing}
            className="w-full bg-black text-white py-3 rounded-lg font-medium flex items-center justify-center"
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <>Add Money</>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}