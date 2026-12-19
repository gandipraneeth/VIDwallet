import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import PaymentSuccessScreen from "./PaymentSuccessScreen";

type Contact = {
  id: number;
  name: string;
  upiId: string;
  avatar: string;
};

interface PaymentFormScreenProps {
  contact: Contact;
  onClose: () => void;
}

export default function PaymentFormScreen({ contact, onClose }: PaymentFormScreenProps) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const handlePayment = () => {
    if (!amount || isNaN(Number(amount))) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }
    
    // Simulating a successful payment
    toast({
      title: "Processing Payment",
      description: `Sending $${amount} to ${contact?.name || "recipient"}`,
      variant: "default",
    });
    
    // Show success screen after a short delay (simulates processing)
    setTimeout(() => {
      setShowSuccess(true);
    }, 1000);
  };
  
  // If success screen is shown, render it instead of the payment form
  if (showSuccess) {
    return (
      <PaymentSuccessScreen 
        amount={amount}
        recipient={{
          name: contact.name,
          upiId: contact.upiId,
          avatar: contact.avatar
        }}
        note={note}
      />
    );
  }
  
  // Otherwise show the payment form
  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center">
      <div className="bg-white text-gray-900 rounded-2xl max-w-md w-[calc(100%-2rem)] max-h-[90vh] max-h-[90dvh] overflow-y-auto animate-in fade-in duration-300">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
          <div className="flex items-center">
            <button 
              onClick={onClose} 
              className="mr-3 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors shadow-sm"
            >
              <i className="ri-arrow-left-line text-2xl text-gray-800"></i>
            </button>
            <h3 className="text-lg font-bold">Transfer Money</h3>
          </div>
          <button onClick={onClose}>
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>
        <div className="p-6">
          <div className="mb-6 flex justify-center">
            <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden">
              <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="text-center mb-6">
            <h4 className="font-medium text-lg">{contact.name}</h4>
            <p className="text-sm text-gray-500">{contact.upiId}</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Add a note (optional)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="focus:ring-primary-500 focus:border-primary-500 block w-full px-3 py-2 border-gray-300 rounded-lg"
              placeholder="What's this payment for?"
            />
          </div>
          
          <button
            onClick={handlePayment}
            className="w-full bg-black text-white py-3 rounded-lg font-medium"
          >
            Pay Now
          </button>
        </div>
      </div>
    </div>
  );
}