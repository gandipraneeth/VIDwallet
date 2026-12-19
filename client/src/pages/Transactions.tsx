import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/components/AppHeader";
import { formatUSD } from "@/lib/utils";

// Transaction tab component
const TransactionTab = ({ 
  label, 
  active, 
  onClick 
}: { 
  label: string; 
  active: boolean; 
  onClick: () => void 
}) => (
  <button 
    onClick={onClick}
    className={`flex-1 text-center py-3 px-4 ${
      active 
        ? "border-b-2 border-blue-600 text-gray-900 font-medium" 
        : "text-gray-500"
    }`}
  >
    {label}
  </button>
);

// Transaction item component
const TransactionItem = ({ transaction }: { transaction: any }) => (
  <div className="bg-white text-gray-900 p-4 rounded-xl shadow-sm border border-gray-100 h-full">
    <div className="flex justify-between items-center">
      <div className="flex items-center min-w-0 flex-1">
        <div className={`w-10 h-10 shrink-0 rounded-full ${
          transaction.type === 'credit' 
            ? 'bg-green-100' 
            : 'bg-red-100'
        } flex items-center justify-center mr-3`}>
          <i className={`${
            transaction.type === 'credit' 
              ? 'ri-arrow-down-line text-green-600' 
              : 'ri-arrow-up-line text-red-600'
          }`}></i>
        </div>
        <div className="min-w-0">
          <h4 className="font-medium truncate">{transaction.title}</h4>
          <p className="text-xs text-gray-500 break-words">{transaction.date}, {transaction.time}</p>
        </div>
      </div>
      <div className="text-right shrink-0 ml-3">
        <div className={`font-semibold ${
          transaction.type === 'credit' 
            ? 'text-green-600' 
            : 'text-red-600'
        }`}>
          {transaction.type === 'credit' ? '+' : '-'}{formatUSD(Math.abs(Number(transaction.amount) || 0))}
        </div>
        <div className="text-xs text-gray-400 break-all">UPI: {transaction.upiId}</div>
      </div>
    </div>
    <div className="mt-3 pt-3 border-t border-gray-100">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <span className="text-xs text-gray-500 min-w-0 break-words">{transaction.note}</span>
        <button className="text-blue-600 text-sm font-medium flex items-center min-h-11 px-2 -mr-2 shrink-0">
          <i className={`${transaction.type === 'credit' ? 'ri-chat-1-line' : 'ri-receipt-line'} mr-1`}></i>
          {transaction.type === 'credit' ? 'Reply' : 'View Details'}
        </button>
      </div>
    </div>
  </div>
);

export default function Transactions() {
  const [activeTab, setActiveTab] = useState("all");

  // Fetch transactions
  const { data: transactions = {} } = useQuery<Record<string, any[]>>({
    queryKey: ["/api/transactions", activeTab],
    staleTime: 60000,
  });

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  // Tabs for transaction types
  const tabs = [
    { id: "all", label: "All" },
    { id: "in", label: "Money In" },
    { id: "out", label: "Money Out" },
  ];

  return (
    <div className="flex-1 pb-20">
      {/* Header */}
      <AppHeader title="Transaction History" />

      {/* Tabs */}
      <div className="bg-white border-b">
        <div className="flex">
          {tabs.map(tab => (
            <TransactionTab
              key={tab.id}
              label={tab.label}
              active={activeTab === tab.id}
              onClick={() => handleTabChange(tab.id)}
            />
          ))}
        </div>
      </div>

      {/* Transaction list */}
      <div className="p-4">
        {Object.keys(transactions).length > 0 ? (
          Object.entries(transactions).map(([date, txs]: [string, any]) => (
            <div key={date} className="mb-4">
              <h3 className="text-sm font-medium text-gray-500 mb-3">{date}</h3>
              <div className="grid gap-3 md:grid-cols-2">
              {txs.map((transaction: any) => (
                <TransactionItem key={transaction.id} transaction={transaction} />
              ))}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-gray-500">
            <i className="ri-history-line text-4xl mb-2"></i>
            <p>No transactions found</p>
          </div>
        )}
      </div>
    </div>
  );
}
