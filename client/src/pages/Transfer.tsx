import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useTransaction } from "@/context/TransactionContext";
import AppHeader from "@/components/AppHeader";
import { motion } from "framer-motion";
import { useState } from "react";
import TransferMoneyModalNew from "@/components/TransferMoneyModalNew";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Contact {
  id: number;
  name: string;
  upiId: string;
  avatar: string;
}

// Transfer option component
const TransferOption = ({ 
  icon, 
  color, 
  title, 
  onClick 
}: { 
  icon: string; 
  color: string; 
  title: string;
  onClick: () => void;
}) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleClick = () => {
    setIsLoading(true);
    
    // Call the actual handler
    onClick();
    
    // Reset loading state after a short delay
    setTimeout(() => {
      setIsLoading(false);
    }, 600);
  };
  
  return (
    <button 
      onClick={handleClick}
      disabled={isLoading}
      className={`bg-white border border-gray-200 rounded-xl p-5 flex flex-col items-center shadow-md 
        ${isLoading ? 'bg-gray-50' : 'hover:bg-gray-50 active:bg-gray-100'} 
        transition relative overflow-hidden`}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-black rounded-full animate-spin"></div>
        </div>
      )}
      {color === "blue" && (
        <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mb-3">
          <i className={`${icon} text-blue-600 text-3xl`}></i>
        </div>
      )}
      {color === "green" && (
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mb-3">
          <i className={`${icon} text-green-600 text-3xl`}></i>
        </div>
      )}
      {color === "purple" && (
        <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center mb-3">
          <i className={`${icon} text-purple-600 text-3xl`}></i>
        </div>
      )}
      {color === "yellow" && (
        <div className="w-14 h-14 rounded-full bg-yellow-100 flex items-center justify-center mb-3">
          <i className={`${icon} text-yellow-600 text-3xl`}></i>
        </div>
      )}
      <span className="font-semibold text-lg text-gray-900">{title}</span>
    </button>
  );
};

// Contact component with animation
const ContactItem = ({ contact, onSend, onTransfer, sending }: {
  contact: Contact;
  onSend: () => void;
  onTransfer: (amount: number) => void;
  sending: boolean;
}) => {
  const [amount, setAmount] = useState("");
  const [showAmount, setShowAmount] = useState(false);

  // Quick Send asks for an explicit amount, then posts it to the API —
  // the amount is always entered by the user, never generated.
  const handleQuickSend = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!showAmount) {
      setShowAmount(true);
      return;
    }
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      return;
    }
    onTransfer(value);
    setAmount("");
    setShowAmount(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-y-3 p-3 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0 overflow-hidden">
        <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
      </div>
      <div className="ml-3 flex-1 min-w-[8rem]">
        <h4 className="font-semibold text-gray-900 text-base break-words">{contact.name}</h4>
        <p className="text-sm font-medium text-gray-600 break-all">{contact.upiId}</p>
      </div>
      <div className="flex items-center space-x-2">
        {showAmount && (
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Amount"
            aria-label={`Amount to send to ${contact.name}`}
            className="w-24 min-h-11 rounded-full border border-gray-300 px-3 text-sm text-gray-900"
          />
        )}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleQuickSend}
          disabled={sending || (showAmount && !(Number(amount) > 0))}
          className="px-4 py-2 min-h-11 whitespace-nowrap rounded-full bg-green-100 text-green-600 text-sm font-semibold shadow-sm disabled:opacity-50"
        >
          {sending ? "Sending…" : showAmount ? "Send" : "Quick Send"}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onSend}
          className="w-11 h-11 shrink-0 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shadow-sm" aria-label={`Send money to ${contact.name}`}
        >
          <i className="ri-send-plane-line text-xl"></i>
        </motion.button>
      </div>
    </div>
  );
};

export default function Transfer() {
  const [, setLocation] = useLocation();
  const { showConfirmation } = useTransaction();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [sendingContactId, setSendingContactId] = useState<number | null>(null);

  // Fetch recent contacts
  const { data: recentContacts = [] as Contact[] } = useQuery<Contact[]>({
    queryKey: ["/api/contacts/recent"],
    staleTime: 60000,
  });

  // The API serves a single demo user; transfers debit that user.
  const { data: profile } = useQuery<{ id: number }>({
    queryKey: ["/api/user/profile"],
    staleTime: 60000,
  });

  const handleBack = () => {
    setLocation("/");
  };

  const handleSendMoney = (contact: Contact) => {
    setSelectedContact(contact);
    setModalOpen(true);
    console.log("Opening modal with contact:", contact);
  };
  
  const handleQuickTransfer = async (amount: number, contact: Contact) => {
    if (!profile?.id) {
      toast({
        title: "Transfer unavailable",
        description: "Could not load the demo user profile. Please try again.",
        variant: "destructive",
      });
      return;
    }
    setSendingContactId(contact.id);
    try {
      // Demo ledger transfer: records a debit via the API (no real
      // payment rails are connected — see README "Honest status").
      await apiRequest("POST", "/api/transactions", {
        userId: profile.id,
        type: "debit",
        amount,
        title: `Sent to ${contact.name}`,
        upiId: contact.upiId,
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      showConfirmation(amount, "transfer", `Sent $${amount} to ${contact.name}`);
    } catch (error) {
      toast({
        title: "Transfer failed",
        description:
          error instanceof Error && error.message.includes("Insufficient funds")
            ? "Insufficient funds for this amount."
            : "The transfer could not be completed. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSendingContactId(null);
    }
  };

  // Transfer method handlers
  const handleMobileTransfer = () => {
    console.log("Mobile transfer button clicked");
    // Create a dummy contact for mobile transfer
    const mobileContact: Contact = {
      id: 1001,
      name: "Mobile Transfer",
      upiId: "mobile@vid",
      avatar: "https://randomuser.me/api/portraits/lego/1.jpg"
    };
    console.log("Opening modal with contact:", mobileContact);
    setSelectedContact(mobileContact);
    setModalOpen(true);
  };
  
  const handleUpiTransfer = () => {
    console.log("UPI transfer button clicked");
    // Create a dummy contact for UPI transfer
    const upiContact: Contact = {
      id: 1002,
      name: "UPI Transfer",
      upiId: "upi@vid",
      avatar: "https://randomuser.me/api/portraits/lego/2.jpg"
    };
    console.log("Opening modal with contact:", upiContact);
    setSelectedContact(upiContact);
    setModalOpen(true);
  };
  
  const handleBankTransfer = () => {
    console.log("Bank transfer button clicked");
    // Create a dummy contact for bank transfer
    const bankContact: Contact = {
      id: 1003,
      name: "Bank Transfer",
      upiId: "bank@vid",
      avatar: "https://randomuser.me/api/portraits/lego/3.jpg"
    };
    console.log("Opening modal with contact:", bankContact);
    setSelectedContact(bankContact);
    setModalOpen(true);
  };
  
  const handleSelfTransfer = () => {
    console.log("Self transfer button clicked");
    // Create a dummy contact for self transfer - using the current user info
    const selfContact: Contact = {
      id: 1004,
      name: "Self Transfer",
      upiId: "self@vid",
      avatar: "https://randomuser.me/api/portraits/lego/4.jpg"
    };
    console.log("Opening modal with contact:", selfContact);
    setSelectedContact(selfContact);
    setModalOpen(true);
  };

  // Transfer options with handlers
  const transferOptions = [
    { icon: "ri-smartphone-line", color: "blue", title: "To Mobile", onClick: handleMobileTransfer },
    { icon: "ri-qr-code-line", color: "green", title: "To UPI ID", onClick: handleUpiTransfer },
    { icon: "ri-bank-line", color: "purple", title: "To Bank Account", onClick: handleBankTransfer },
    { icon: "ri-user-line", color: "yellow", title: "To Self", onClick: handleSelfTransfer },
  ];

  const handleCloseModal = () => {
    setModalOpen(false);
    setTimeout(() => setSelectedContact(null), 300);
  };

  return (
    <div className="flex-1 pb-20">
      {/* Header */}
      <AppHeader
        title="Transfer Money"
        showBackButton={true}
        onBack={handleBack}
      />

      {/* Transfer Options */}
      <div className="p-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {transferOptions.map((option, index) => (
            <TransferOption
              key={index}
              icon={option.icon}
              color={option.color}
              title={option.title}
              onClick={option.onClick}
            />
          ))}
        </div>

        <h3 className="font-bold text-lg mb-4">Recent Contacts</h3>
        
        <div className="grid gap-4 md:grid-cols-2">
          {recentContacts.length > 0 ? (
            recentContacts.map((contact: Contact) => (
              <ContactItem
                key={contact.id}
                contact={contact}
                onSend={() => handleSendMoney(contact)}
                onTransfer={(amount) => handleQuickTransfer(amount, contact)}
                sending={sendingContactId === contact.id}
              />
            ))
          ) : (
            <div className="text-center py-6 text-gray-500">
              <i className="ri-user-search-line text-3xl mb-2"></i>
              <p>No recent contacts found</p>
            </div>
          )}
        </div>
      </div>
      
      {/* New Transfer Money Modal */}
      <TransferMoneyModalNew 
        contact={selectedContact}
        isOpen={modalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
