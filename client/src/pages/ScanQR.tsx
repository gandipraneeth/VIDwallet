import { useState } from "react";
import { useLocation } from "wouter";
import AppHeader from "@/components/AppHeader";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import PaymentFormScreen from "@/components/PaymentFormScreen";

export default function ScanQR() {
  const [, setLocation] = useLocation();
  const [upiId, setUpiId] = useState("");
  const { toast } = useToast();
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedContact, setSelectedContact] = useState<any>(null);

  const handleBack = () => {
    setLocation("/");
  };
  
  const handleClosePaymentForm = () => {
    setShowPaymentForm(false);
    setSelectedContact(null);
  };

  const handleVerifyUPI = () => {
    if (!upiId) {
      toast({
        title: "Error",
        description: "Please enter a UPI ID",
        variant: "destructive",
      });
      return;
    }

    // Validate UPI ID format (basic validation)
    if (!upiId.includes("@")) {
      toast({
        title: "Invalid UPI ID",
        description: "Please enter a valid UPI ID",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "UPI ID Verified",
      description: `${upiId} is a valid UPI ID`,
    });
    
    // Create a contact object from the UPI ID
    const contact = {
      id: 999, // Temporary ID for the modal
      name: upiId.split('@')[0], // Extract name from UPI ID
      upiId: upiId,
      avatar: `https://randomuser.me/api/portraits/men/32.jpg`, // Default avatar from a working URL
    };
    
    console.log('Opening payment form for contact:', contact);
    
    // Show the payment form
    setSelectedContact(contact);
    setShowPaymentForm(true);
    
    // Add a confirmation toast
    toast({
      title: "Opening Payment Screen",
      description: "Preparing payment for " + contact.name,
    });
  };

  const handleUploadQR = () => {
    try {
      // Show a confirmation toast
      toast({
        title: "QR Scanner Activated",
        description: "In a real app, this would open your camera/file picker",
      });
      
      // Simulate successful scan after a short delay
      setTimeout(() => {
        // Mock UPI ID detection
        const detectedUpiId = "user123@vid";
        setUpiId(detectedUpiId);
        
        // Show success toast
        toast({
          title: "QR Code Scanned",
          description: `UPI ID detected: ${detectedUpiId}`,
        });
        
        // Create a contact object from the detected UPI ID
        const contact = {
          id: 999, // Temporary ID for the modal
          name: detectedUpiId.split('@')[0], // Extract name from UPI ID
          upiId: detectedUpiId,
          avatar: `https://randomuser.me/api/portraits/men/67.jpg`, // Default avatar from a working URL
        };
        
        console.log('Opening payment form for scanned contact:', contact);
        
        // Show the payment form
        setSelectedContact(contact);
        setShowPaymentForm(true);
        
        // Add a confirmation toast
        toast({
          title: "Opening Payment Screen",
          description: "Preparing payment for " + contact.name,
        });
      }, 1500);
    } catch (error) {
      toast({
        title: "Scan Failed",
        description: "Could not access camera or process QR code",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex-1 pb-20">
      {/* Header */}
      <AppHeader
        title="Scan QR Code"
        showBackButton={true}
        onBack={handleBack}
        bgColor="bg-black"
      />

      {/* QR Scanner */}
      <div className="flex-1 flex flex-col items-center bg-black">
        <div className="p-6 text-center text-white">
          <p>Scan any QR code to pay</p>
        </div>
        
        <div className="w-64 h-64 max-w-[85vw] max-h-[85vw] aspect-square border-2 border-white rounded-lg relative my-6 overflow-hidden">
          {/* Scanner corners */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white"></div>
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white"></div>
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white"></div>
          
          {/* Scanner animation */}
          <div className="absolute left-0 right-0 h-1 bg-green-500 animate-bounce transform transition-all duration-1000 z-10"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3/4 h-3/4 bg-gray-800/30 rounded-lg flex items-center justify-center">
              <p className="text-white text-xs text-center">Position QR code inside the frame</p>
            </div>
          </div>
          
          {/* Active scanner effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-green-500/10 to-blue-500/10 animate-pulse"></div>
        </div>
        
        <div className="p-4 text-center">
          <button 
            onClick={handleUploadQR}
            className="bg-white text-black px-4 py-2 min-h-11 rounded-lg font-medium"
          >
            <i className="ri-image-line mr-1"></i> Upload QR Code
          </button>
        </div>
        
        <div className="mt-auto w-full max-w-md p-4 text-white">
          <p className="text-center text-sm mb-4">Or enter UPI ID manually</p>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Enter UPI ID or mobile number" 
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full py-3 px-4 pr-24 rounded-lg text-gray-700 text-base" 
            />
            <button 
              onClick={handleVerifyUPI}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black text-white px-3 py-2 min-h-10 rounded-lg text-sm"
            >
              Verify
            </button>
          </div>
        </div>
      </div>
      
      {/* Payment Form */}
      {showPaymentForm && selectedContact && (
        <PaymentFormScreen 
          contact={selectedContact} 
          onClose={handleClosePaymentForm} 
        />
      )}
    </div>
  );
}
