import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useLocation } from "wouter";

type TransferContact = {
  id: number;
  name: string;
  upiId: string;
  avatar: string;
};

type AppContextType = {
  isTransferModalOpen: boolean;
  currentLocation: string;
  selectedContact: TransferContact | null;
  openTransferModal: (contact?: TransferContact) => void;
  closeTransferModal: () => void;
  navigate: (path: string) => void;
};

// Create context with a default value that matches the shape of AppContextType
const defaultContextValue: AppContextType = {
  isTransferModalOpen: false,
  currentLocation: "",
  selectedContact: null,
  openTransferModal: () => {},
  closeTransferModal: () => {},
  navigate: () => {},
};

const AppContext = createContext<AppContextType>(defaultContextValue);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<TransferContact | null>(null);
  const [, setLocation] = useLocation();
  const [currentLocation, setCurrentLocation] = useState("");
  
  // Temporary contact storage for race condition handling
  const [pendingContact, setPendingContact] = useState<TransferContact | null>(null);
  
  // Effect to update selected contact after modal is opened
  useEffect(() => {
    if (isTransferModalOpen && pendingContact) {
      setSelectedContact(pendingContact);
      setPendingContact(null);
    }
  }, [isTransferModalOpen, pendingContact]);

  const openTransferModal = (contact?: TransferContact) => {
    console.log('openTransferModal called with contact:', contact);
    
    if (contact) {
      console.log('Setting pendingContact to:', contact);
      // Store contact in temp state to avoid race condition
      setPendingContact(contact);
      
      // First ensure we open the modal, then the effect will set the contact
      setIsTransferModalOpen(true);
    } else {
      console.log('No contact provided to openTransferModal');
      setIsTransferModalOpen(true);
    }
  };

  const closeTransferModal = () => {
    setIsTransferModalOpen(false);
    // Clear contact after modal is closed with delay
    setTimeout(() => {
      setSelectedContact(null);
      setPendingContact(null);
    }, 300);
  };

  const navigate = (path: string) => {
    setCurrentLocation(path);
    setLocation(path);
  };

  return (
    <AppContext.Provider
      value={{
        isTransferModalOpen,
        currentLocation,
        selectedContact,
        openTransferModal,
        closeTransferModal,
        navigate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  return context;
}
