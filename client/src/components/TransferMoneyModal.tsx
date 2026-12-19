import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useAppContext } from "@/context/AppContext";
import { useToast } from "@/hooks/use-toast";

export default function TransferMoneyModal() {
  const { closeTransferModal, selectedContact } = useAppContext();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  
  // Debug logging
  console.log("TransferMoneyModal rendered with selectedContact:", selectedContact);
  
  useEffect(() => {
    // Prevent scrolling on the background when modal is open
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  // Escape closes the sheet.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeTransferModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeTransferModal]);
  
  const handlePayment = () => {
    if (!amount || isNaN(Number(amount))) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }

    // Set processing state
    setIsProcessing(true);
    
    // Simulate API call with a delay
    setTimeout(() => {
      // Simulating a successful payment
      toast({
        title: "Payment Successful",
        description: `$${amount} sent to ${selectedContact?.name || "recipient"}`,
        variant: "default",
      });
      
      closeTransferModal();
      setIsProcessing(false);
    }, 1500);
  };
  
  // Portal to <body> so the sheet escapes the page-transition stacking
  // context and always paints above the fixed bottom navigation.
  // Bottom padding keeps the sheet (and its Pay Now button) clear of
  // the nav; the sheet itself scrolls when content is taller.
  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 z-[60] flex items-end justify-center px-3 pt-6 pb-[88px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeTransferModal();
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
              onClick={closeTransferModal}
              className="mr-3 min-h-11 min-w-11 inline-flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors shadow-sm"
            >
              <i className="ri-arrow-left-line text-2xl text-gray-800"></i>
            </button>
            <h3 className="text-lg font-bold">Transfer Money</h3>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={closeTransferModal}
            className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>
        <div className="p-6">
          {selectedContact ? (
            <>
              <div className="mb-6 flex justify-center">
                <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden">
                  <img src={selectedContact.avatar} alt={selectedContact.name} className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="text-center mb-6">
                <h4 className="font-medium text-lg">{selectedContact.name}</h4>
                <p className="text-sm text-gray-500">{selectedContact.upiId}</p>
              </div>
            </>
          ) : (
            <div className="text-center mb-6">
              <h4 className="font-medium text-lg">Enter payment details</h4>
            </div>
          )}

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
            disabled={isProcessing}
            className={`w-full bg-black text-white py-3 rounded-lg font-medium relative ${
              isProcessing ? 'opacity-90' : ''
            }`}
          >
            {isProcessing ? (
              <>
                <span className="opacity-0">Pay Now</span>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  <span>Processing...</span>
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
