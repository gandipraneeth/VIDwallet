import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

type Contact = {
  id: number;
  name: string;
  upiId: string;
  avatar: string;
};

type Step = 'initial' | 'details';

interface TransferMoneyModalNewProps {
  contact: Contact | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function TransferMoneyModalNew({
  contact,
  isOpen, 
  onClose
}: TransferMoneyModalNewProps) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [recipientInfo, setRecipientInfo] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>('initial');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // The API serves a single demo user; transfers debit that user.
  const { data: profile } = useQuery<{ id: number }>({
    queryKey: ["/api/user/profile"],
    staleTime: 60000,
  });

  useEffect(() => {
    if (isOpen) {
      // Prevent scrolling on the background when modal is open
      document.body.style.overflow = "hidden";
      
      // Clear recipient info when modal opens with a new contact
      setRecipientInfo("");
      
      // Set the initial step based on contact type
      if (contact && (contact.name === "Mobile Transfer" || 
                     contact.name === "UPI Transfer" || 
                     contact.name === "Bank Transfer")) {
        setCurrentStep('details');
      } else {
        setCurrentStep('initial');
      }
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen, contact]);

  // Escape closes the sheet.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);
  
  const handleBack = () => {
    // Go back to the previous step or close if on initial step
    if (currentStep === 'details') {
      setCurrentStep('initial');
      onClose(); // For transfer option modals, we need to close and go back to transfer screen
    } else {
      onClose();
    }
  };
  
  const handlePayment = async () => {
    // Check if amount is valid
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter an amount greater than 0",
        variant: "destructive",
      });
      return;
    }

    // Validate recipient info based on transfer type
    if (needsRecipientInfo() && !recipientInfo) {
      toast({
        title: "Missing information",
        description: getRecipientInfoValidationMessage(),
        variant: "destructive",
      });
      return;
    }

    if (!profile?.id) {
      toast({
        title: "Transfer unavailable",
        description: "Could not load the demo user profile. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      // Demo ledger transfer: records a debit via the API. No real
      // payment rails are connected (see README "Honest status").
      await apiRequest("POST", "/api/transactions", {
        userId: profile.id,
        type: "debit",
        amount: value,
        title: `Sent to ${getRecipientDisplayName()}`,
        note: note || undefined,
        upiId: needsRecipientInfo() ? recipientInfo : contact?.upiId,
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });

      toast({
        title: "Payment Successful",
        description: `$${amount} sent to ${getRecipientDisplayName()}`,
        variant: "default",
      });

      onClose();

      // Reset form
      setAmount("");
      setNote("");
      setRecipientInfo("");
    } catch (error) {
      toast({
        title: "Payment failed",
        description:
          error instanceof Error && error.message.includes("Insufficient funds")
            ? "Insufficient funds for this amount."
            : "The payment could not be completed. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Helper methods for transfer-specific functionality
  const getTransferType = () => {
    if (!contact) return null;
    
    if (contact.name === "Mobile Transfer") return "mobile";
    if (contact.name === "UPI Transfer") return "upi";
    if (contact.name === "Bank Transfer") return "bank";
    if (contact.name === "Self Transfer") return "self";
    
    return "contact"; // Regular contact transfer
  };
  
  const needsRecipientInfo = () => {
    const type = getTransferType();
    return type === "mobile" || type === "upi" || type === "bank";
  };
  
  const getRecipientInputLabel = () => {
    const type = getTransferType();
    
    switch (type) {
      case "mobile": return "Enter Mobile Number";
      case "upi": return "Enter UPI ID";
      case "bank": return "Enter Account Number";
      default: return "";
    }
  };
  
  const getRecipientInputPlaceholder = () => {
    const type = getTransferType();
    
    switch (type) {
      case "mobile": return "(555) 123-4567";
      case "upi": return "username@vid";
      case "bank": return "XXXX XXXX XXXX XXXX";
      default: return "";
    }
  };
  
  const getRecipientInfoValidationMessage = () => {
    const type = getTransferType();
    
    switch (type) {
      case "mobile": return "Please enter a valid mobile number";
      case "upi": return "Please enter a valid UPI ID";
      case "bank": return "Please enter a valid account number";
      default: return "Please enter valid recipient information";
    }
  };
  
  const getRecipientDisplayName = () => {
    const type = getTransferType();
    
    if (type === "mobile" || type === "upi" || type === "bank") {
      return recipientInfo || contact?.name || "recipient";
    }
    
    return contact?.name || "recipient";
  };
  
  if (!isOpen) {
    return null;
  }
  
  // Portal to <body> so the sheet escapes the page-transition stacking
  // context and always paints above the fixed bottom navigation.
  // Bottom padding keeps the sheet (and its Pay Now button) clear of
  // the nav; the sheet itself scrolls when content is taller.
  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 z-[60] flex items-end justify-center px-3 pt-6 pb-[88px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Transfer Money"
        className="bg-white text-gray-900 rounded-2xl max-w-md w-full max-h-full overflow-y-auto animate-in slide-in-from-bottom duration-300"
      >
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Back"
              onClick={handleBack}
              className="mr-3 min-h-11 min-w-11 inline-flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors shadow-sm"
            >
              <i className="ri-arrow-left-line text-2xl text-gray-800"></i>
            </button>
            <h3 className="text-xl font-bold text-gray-900">Transfer Money</h3>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>
        <div className="p-6">
          {contact ? (
            <>
              <div className="mb-6 flex justify-center">
                <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden">
                  <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="text-center mb-6">
                <h4 className="font-semibold text-lg text-gray-900">{contact.name}</h4>
                {contact.upiId && <p className="text-sm font-medium text-gray-600">{contact.upiId}</p>}
              </div>
            </>
          ) : (
            <div className="text-center mb-6">
              <h4 className="font-medium text-lg">Enter payment details</h4>
            </div>
          )}

          {/* Additional recipient info input based on transfer type */}
          {needsRecipientInfo() && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                {getRecipientInputLabel()}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={recipientInfo}
                  onChange={(e) => setRecipientInfo(e.target.value)}
                  className="focus:ring-primary-500 focus:border-primary-500 block w-full px-3 py-3 text-base font-medium border-gray-300 rounded-lg shadow-sm"
                  placeholder={getRecipientInputPlaceholder()}
                />
                
                {/* Action buttons for different transfer types */}
                {getTransferType() === "upi" && (
                  <button 
                    type="button" 
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gray-200 p-2 rounded-md"
                    onClick={() => {
                      toast({
                        title: "Scan QR Code",
                        description: "QR code scanner would open here",
                        variant: "default",
                      });
                    }}
                  >
                    <i className="ri-qr-scan-line text-lg"></i>
                  </button>
                )}
                
                {/* Contacts button for mobile transfers */}
                {getTransferType() === "mobile" && (
                  <button 
                    type="button" 
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gray-200 p-2 rounded-md"
                    onClick={() => {
                      toast({
                        title: "Select Contact",
                        description: "Contact selector would open here",
                        variant: "default",
                      });
                    }}
                  >
                    <i className="ri-contacts-book-line text-lg"></i>
                  </button>
                )}
              </div>
              
              {/* Bank account selector for bank transfers */}
              {getTransferType() === "bank" && (
                <div className="mt-2">
                  <select 
                    className="block w-full px-3 py-2 border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    onChange={(e) => {
                      if (e.target.value !== "new") {
                        setRecipientInfo(e.target.value);
                      }
                    }}
                    value={recipientInfo || ""}
                  >
                    <option value="">Select a saved account</option>
                    <option value="1234567890">Bank of America - 1234</option>
                    <option value="0987654321">Chase - 4321</option>
                    <option value="new">+ Add new account</option>
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-2">Amount</label>
            <div className="relative mt-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-700 text-xl font-semibold">$</span>
              </div>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 pr-3 py-3 text-2xl font-semibold border-gray-300 rounded-lg"
                placeholder="0.00"
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-2">Add a note (optional)</label>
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
            disabled={isProcessing}
            className={`w-full bg-black text-white py-3.5 rounded-lg font-semibold text-lg relative hover:bg-gray-900 transition-colors ${
              isProcessing ? 'opacity-90' : ''
            }`}
          >
            {isProcessing ? (
              <>
                <span className="opacity-0">Pay Now</span>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  <span className="font-medium">Processing...</span>
                </div>
              </>
            ) : (
              'Pay Now'
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}