import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";

type WalletBalanceCardProps = {
  balance: number;
  percentChange: number;
  onAddMoney: () => void;
};

// Define transaction type
interface Transaction {
  id: number;
  userId: number;
  type: 'credit' | 'debit';
  amount: number;
  title: string;
  description?: string;
  category?: string;
  merchantId?: number;
  time: string;
  timestamp: string;
}

// Define transactions by date type
interface TransactionsByDate {
  [date: string]: Transaction[];
}

export default function WalletBalanceCard({
  balance,
  percentChange,
  onAddMoney,
}: WalletBalanceCardProps) {
  const [isHidden, setIsHidden] = useState(false);
  const [showTransactions, setShowTransactions] = useState(false);
  const [transactionFilter, setTransactionFilter] = useState("all");
  const [, setLocation] = useLocation();
  const isLoading = balance === 0 && percentChange === 0;
  
  // Get transactions for mini history view
  const { data: transactions = {} as TransactionsByDate, isLoading: isLoadingTransactions } = useQuery<TransactionsByDate>({
    queryKey: ["/api/transactions", transactionFilter],
    staleTime: 60000,
    enabled: showTransactions,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    })
      .format(amount)
      .trim();
  };

  // Mini transaction item component
  const MiniTransactionItem = ({ transaction }: { transaction: Transaction }) => (
    <div className="flex items-center justify-between py-2 border-b border-gray-200">
      <div className="flex items-center min-w-0">
        <div className={`w-8 h-8 shrink-0 rounded-full ${
          transaction.type === 'credit' 
            ? 'bg-royal-emerald bg-opacity-10' 
            : 'bg-ruby-signal bg-opacity-10'
        } flex items-center justify-center mr-2`}>
          <i className={`${
            transaction.type === 'credit' 
              ? 'ri-arrow-down-line text-royal-emerald' 
              : 'ri-arrow-up-line text-ruby-signal'
          } text-sm`}></i>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-800 truncate">{transaction.title}</p>
          <p className="text-xs text-gray-500">{transaction.time}</p>
        </div>
      </div>
      <div className={`text-sm font-medium ${
        transaction.type === 'credit' 
          ? 'text-royal-emerald' 
          : 'text-ruby-signal'
      }`}>
        {transaction.type === 'credit' ? '+' : '-'}${transaction.amount}
      </div>
    </div>
  );

  const toggleTransactions = () => {
    setShowTransactions(!showTransactions);
  };

  return (
    <div className="px-4 -mt-6">
      <Card className="bg-white p-5 border border-gray-100 transition-all duration-300 hover:shadow-lg relative overflow-hidden">
        {/* Premium card subtle decorative elements */}
        <div className="absolute top-0 right-0 w-24 h-24 opacity-5 transform translate-x-6 -translate-y-6 rounded-full bg-gradient-to-br from-sovereign-gold/10 to-amber-400/10"></div>
        
        {/* Royal Reserve premium badge - simplified */}
        <div className="absolute top-3 right-3 transform z-20">
          <div className="flex items-center justify-center rounded-full bg-black p-0.5 border border-sovereign-gold/20 shadow-sm">
            <div className="w-5 h-5 rounded-full bg-gradient-to-b from-sovereign-gold to-amber-500 flex items-center justify-center">
              <svg className="w-3 h-3 text-black" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </div>
          </div>
        </div>
        
        <div 
          className="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between mb-4 cursor-pointer relative z-10" 
          onClick={toggleTransactions}
        >
          <div className="min-w-0">
            <h3 className="text-xs text-gray-500 flex items-center gap-2 mb-2">
              <span className="flex items-center">
                <span className="inline-block w-1 h-1 rounded-full bg-sovereign-gold mr-1"></span>
                <span>Royal Reserve</span>
              </span>
              <span className="inline-flex items-center justify-center bg-sovereign-gold/10 text-sovereign-gold text-[10px] px-1.5 py-0.5 rounded-full font-medium">
                VID
              </span>
            </h3>
            <div className="bg-black rounded-lg px-4 py-3 border border-gray-700">
              <div className="text-xs text-white font-medium tracking-wide mb-1.5">WALLET BALANCE</div>
              <div className="flex items-center">
                {isLoading ? (
                  <Skeleton className="h-10 w-36" />
                ) : (
                  <div className="relative">
                    <div className="flex items-center">
                      <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white whitespace-nowrap">
                        {isHidden ? "•••••••" : formatCurrency(balance)}
                      </span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsHidden(!isHidden);
                        }} 
                        className="ml-2 min-w-11 min-h-11 inline-flex items-center justify-center text-white hover:text-sovereign-gold transition-colors focus:outline-none"
                        aria-label={isHidden ? "Show balance" : "Hide balance"}
                      >
                        <i className={`${isHidden ? "ri-eye-line" : "ri-eye-off-line"}`}></i>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onAddMoney();
            }}
            className="self-start min-[480px]:self-auto px-3.5 py-2 min-h-11 rounded-full text-xs transition-all flex items-center gap-1.5 group bg-sovereign-gold hover:bg-amber-500 shadow-sm hover:shadow-md border border-sovereign-gold shrink-0"
          >
            <span className="w-4 h-4 rounded-full bg-midnight-onyx flex items-center justify-center transition-transform group-hover:scale-110">
              <i className="ri-add-line text-sovereign-gold text-[10px]"></i>
            </span>
            <span className="text-midnight-onyx font-medium">Add Money</span>
          </Button>
        </div>
        
        {isLoading ? (
          <Skeleton className="h-5 w-24" />
        ) : (
          <div className="flex items-center text-sm relative z-10">
            <span className={`font-medium flex items-center ${percentChange >= 0 ? "text-royal-emerald" : "text-ruby-signal"}`}>
              <i className={`${percentChange >= 0 ? "ri-arrow-up-circle-fill" : "ri-arrow-down-circle-fill"} mr-1`}></i>
              {Math.abs(percentChange)}%
            </span>
            <span className="text-gray-500 ml-2">this month</span>
            
            <div className="ml-auto flex space-x-2">
              <button 
                className="rounded-full w-11 h-11 flex items-center justify-center transition-all border border-sovereign-gold/10 group hover:border-sovereign-gold/30"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTransactions();
                }}
              >
                <i className={`ri-history-line ${showTransactions ? 'text-sovereign-gold' : 'text-gray-500'} group-hover:text-sovereign-gold transition-colors`}></i>
                
                {/* Highlight effect on active button */}
                {showTransactions && (
                  <span className="absolute inset-0 rounded-full border border-sovereign-gold/30 animate-premium-pulse"></span>
                )}
              </button>
              
              <button 
                className="rounded-full w-11 h-11 flex items-center justify-center transition-all border border-sovereign-gold/10 group relative hover:border-sovereign-gold/30"
                onClick={(e) => {
                  e.stopPropagation();
                  setLocation("/transactions");
                }}
              >
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-sovereign-gold rounded-full animate-premium-glow"></span>
                <i className="ri-arrow-left-right-line text-steel-mist group-hover:text-sovereign-gold transition-colors"></i>
              </button>
            </div>
          </div>
        )}
        
        {/* Transaction History */}
        {showTransactions && (
          <div className="mt-4 pt-3 border-t border-gray-200 animate-in slide-in-from-top duration-200 relative z-10">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-medium text-gray-800">Recent Transactions</h4>
              <div className="flex space-x-2">
                <button
                  onClick={() => setTransactionFilter("all")}
                  className={`text-xs px-3 py-1 min-h-10 rounded-full transition-all border ${
                    transactionFilter === "all" 
                      ? "bg-sovereign-gold text-white font-semibold border-sovereign-gold" 
                      : "bg-gray-100 text-gray-600 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setTransactionFilter("in")}
                  className={`text-xs px-3 py-1 min-h-10 rounded-full transition-all border ${
                    transactionFilter === "in" 
                      ? "bg-royal-emerald text-white font-semibold border-royal-emerald" 
                      : "bg-gray-100 text-gray-600 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  In
                </button>
                <button
                  onClick={() => setTransactionFilter("out")}
                  className={`text-xs px-3 py-1 min-h-10 rounded-full transition-all border ${
                    transactionFilter === "out" 
                      ? "bg-ruby-signal text-white font-semibold border-ruby-signal" 
                      : "bg-gray-100 text-gray-600 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  Out
                </button>
              </div>
            </div>
            
            {isLoadingTransactions ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center py-2">
                    <Skeleton className="w-8 h-8 rounded-full mr-2" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-24 mb-1" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : Object.keys(transactions).length > 0 ? (
              <div className="max-h-[250px] overflow-y-auto custom-scrollbar pr-1">
                {Object.entries(transactions).slice(0, 1).map(([date, txs]: [string, Transaction[]]) => (
                  <div key={date}>
                    <h5 className="text-xs font-medium text-gray-500 mb-1">{date}</h5>
                    {txs.slice(0, 5).map((transaction: Transaction) => (
                      <MiniTransactionItem key={transaction.id} transaction={transaction} />
                    ))}
                    {txs.length > 5 && (
                      <div 
                        className="text-xs text-center py-2 cursor-pointer transition-all font-medium relative group"
                        onClick={() => setLocation("/transactions")}
                      >
                        <div className="flex items-center justify-center">
                          <span className="text-electric-azure group-hover:text-sovereign-gold transition-colors">View more transactions</span>
                          <i className="ri-arrow-right-line ml-1 text-electric-azure group-hover:text-sovereign-gold transition-all group-hover:translate-x-0.5"></i>
                        </div>
                        <div className="absolute inset-x-0 bottom-0 mx-auto w-24 h-px bg-gradient-to-r from-transparent via-electric-azure to-transparent opacity-30 group-hover:w-36 group-hover:via-sovereign-gold transition-all"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-white rounded-lg border border-gray-200 shadow-sm relative overflow-hidden">
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-full bg-gray-100 mx-auto mb-3 flex items-center justify-center">
                    <i className="ri-inbox-line text-2xl text-gray-400"></i>
                  </div>
                  <p className="text-xs text-gray-600 mb-1">No transactions found</p>
                  <p className="text-[10px] text-gray-500">Add money to start your journey</p>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
