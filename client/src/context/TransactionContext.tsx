import { createContext, useContext, useState, ReactNode } from "react";
import TransactionConfirmation from "@/components/TransactionConfirmation";

type TransactionType = "credit" | "debit" | "transfer";

interface TransactionContextType {
  showConfirmation: (amount: number, type: TransactionType, message?: string) => void;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [showAnimation, setShowAnimation] = useState(false);
  const [transactionDetails, setTransactionDetails] = useState({
    amount: 0,
    type: "credit" as TransactionType,
    message: "Transaction Complete",
  });

  const showConfirmation = (amount: number, type: TransactionType, message?: string) => {
    setTransactionDetails({
      amount,
      type,
      message: message || `${type.charAt(0).toUpperCase() + type.slice(1)} Complete`,
    });
    setShowAnimation(true);
  };

  return (
    <TransactionContext.Provider value={{ showConfirmation }}>
      {children}
      <TransactionConfirmation
        show={showAnimation}
        amount={transactionDetails.amount}
        type={transactionDetails.type}
        message={transactionDetails.message}
        onComplete={() => setShowAnimation(false)}
      />
    </TransactionContext.Provider>
  );
}

export function useTransaction() {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error("useTransaction must be used within a TransactionProvider");
  }
  return context;
}