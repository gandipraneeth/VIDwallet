import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation } from "wouter";
import { useAppContext } from "@/context/AppContext";
import AppHeader from "@/components/AppHeader";
import WalletBalanceCard from "@/components/WalletBalanceCard";
import QuickSave from "@/components/QuickSave";

import AddMoneyModal from "@/components/AddMoneyModal";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

// Bill category component
const BillCategory = ({ icon, color, name }: { icon: string; color: string; name: string }) => {
  // Create a safe color class - default to slate if the color isn't valid
  const safeColorClass = ['blue', 'red', 'green', 'yellow', 'purple', 'pink', 'indigo', 'gray', 'brown'].includes(color) 
    ? color 
    : 'slate';
  
  return (
    <div className="flex flex-col items-center cursor-pointer transition-all hover:scale-105 hover:-translate-y-1">
      <div className={`w-16 h-16 rounded-xl bg-${safeColorClass}-100 flex items-center justify-center mb-2 shadow-md border border-${safeColorClass}-200`}>
        <i className={`${icon} text-${safeColorClass}-600 text-2xl`}></i>
      </div>
      <span className="text-xs font-medium text-center text-gray-800">{name}</span>
    </div>
  );
};

// Offer card component
const OfferCard = ({ image, title, description }: { image: string; title: string; description: string }) => (
  <div className="flex-shrink-0 w-64 max-w-[85vw] sm:w-72 h-36 rounded-xl overflow-hidden relative group shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
    <img src={image} alt={title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 flex flex-col justify-end">
      <Badge className="self-start mb-1 bg-sovereign-gold text-midnight-onyx hover:bg-amber-400 shadow-md">{title}</Badge>
      <p className="text-white text-sm font-medium drop-shadow-md">{description}</p>
    </div>
  </div>
);

export default function Home() {
  const { openTransferModal } = useAppContext();
  const queryClient = useQueryClient();
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);

  // Fetch wallet data
  const { data: walletData } = useQuery<{ balance: number; percentChange: number }>({
    queryKey: ["/api/wallet"],
    staleTime: 60000,
  });

  const handleAddMoney = () => {
    setShowAddMoneyModal(true);
  };
  
  const handleCloseAddMoney = () => {
    setShowAddMoneyModal(false);
  };
  
  const handleAddMoneySuccess = (amount: number) => {
    // For now, we'll just invalidate the wallet query to refresh the balance
    // In a real app, this would call an API to add money to the wallet
    queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
  };

  // Fetch bill categories from API
  const { data: billCategories = [] } = useQuery<{ icon: string; color: string; name: string }[]>({
    queryKey: ["/api/bill-categories"],
    staleTime: 60000,
  });

  // Offers data
  const offers = [
    {
      image: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      title: "20% Cashback",
      description: "On Movie Tickets",
    },
    {
      image: "https://images.unsplash.com/photo-1559087867-ce4c91325525?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      title: "$10 Off",
      description: "On Food Delivery",
    },
    {
      image: "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      title: "Festival Offer",
      description: "Earn 5x Rewards",
    },
  ];

  // Loading states
  const isLoadingWallet = !walletData;
  const isLoadingBillCategories = !billCategories.length;

  const [showQuickSave, setShowQuickSave] = useState(false);
  const [, setLocation] = useLocation();

  return (
    <div className="flex-1 pb-20">
      {/* App Header */}
      <AppHeader showCitySelector={true} bgColor="bg-black" textColor="text-white" />

      {/* Wallet Balance Card */}
      <WalletBalanceCard
        balance={walletData?.balance || 0}
        percentChange={walletData?.percentChange || 0}
        onAddMoney={handleAddMoney}
      />

      {/* Primary Actions */}
      <div className="px-4 mt-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <button
            onClick={() => setLocation("/scan")}
            className="bg-sovereign-gold text-midnight-onyx rounded-xl flex flex-col items-center justify-center py-5 shadow-md hover:bg-amber-500 transition-all duration-200 active:scale-98"
          >
            <i className="ri-qr-scan-line text-3xl mb-2"></i>
            <span className="font-medium">Scan QR Code</span>
          </button>
          <button
            onClick={() => setLocation("/transfer")}
            className="bg-gray-100 text-gray-800 rounded-xl flex flex-col items-center justify-center py-5 shadow-md hover:bg-gray-200 transition-all duration-200 active:scale-98"
          >
            <i className="ri-send-plane-line text-3xl mb-2"></i>
            <span className="font-medium">Transfer Money</span>
          </button>
        </div>
        
        {/* Quick Save Toggle Button */}
        <Button 
          variant={showQuickSave ? "default" : "outline"}
          className="w-full flex items-center justify-center gap-2 py-5"
          onClick={() => setShowQuickSave(!showQuickSave)}
        >
          <i className={`ri-save-line text-lg ${showQuickSave ? 'animate-pulse' : ''}`}></i>
          <span>{showQuickSave ? "Hide Quick Save" : "Quick Save Expense"}</span>
        </Button>
        
        {/* Quick Save Component */}
        {showQuickSave && (
          <div className="mt-4 animate-in slide-in-from-top duration-300">
            <QuickSave />
          </div>
        )}
      </div>

      {/* Recharge & Pay Bills */}
      <div className="mt-8 px-4 py-5 bg-white rounded-lg mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 min-w-0">Recharge & Pay Bills</h2>
          <button className="text-sovereign-gold hover:text-amber-600 text-sm font-medium transition-colors min-h-11 inline-flex items-center px-2 -mr-2 shrink-0">
            View All
          </button>
        </div>
        
        {isLoadingBillCategories ? (
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {Array(8).fill(0).map((_, index) => (
              <div key={index} className="flex flex-col items-center">
                <Skeleton className="w-14 h-14 rounded-xl mb-2" />
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 md:grid-cols-8 gap-y-6 gap-x-3">
            {billCategories.map((category, index) => (
              <BillCategory
                key={index}
                icon={category.icon}
                color={category.color}
                name={category.name}
              />
            ))}
          </div>
        )}
      </div>

      {/* Round-Up Savings Card */}
      <div className="mt-8 px-4 py-5 bg-white rounded-lg mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Round-Up Savings</h2>
          <Button 
            variant="link" 
            className="text-sovereign-gold hover:text-amber-600 text-sm font-medium transition-colors p-0"
            onClick={() => setLocation("/roundup-savings")}
          >
            View Details
          </Button>
        </div>
        
        <Card className="p-5 border-2 border-sovereign-gold/30 shadow-md mb-6 bg-gradient-to-br from-white to-amber-50">
          <div className="flex items-center gap-4 mb-4 min-w-0">
            <div className="w-14 h-14 bg-gradient-to-br from-sovereign-gold/20 to-amber-100 rounded-full flex items-center justify-center flex-shrink-0 shadow-inner">
              <i className="ri-coins-line text-sovereign-gold text-2xl"></i>
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-900">Save spare change automatically</h3>
              <p className="text-sm text-gray-600">Round up transactions to the nearest dollar</p>
            </div>
          </div>
          
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
            <div className="bg-gradient-to-r from-sovereign-gold to-amber-400 h-full rounded-full" style={{ width: "60%" }}></div>
          </div>
          <div className="flex justify-between mt-2 mb-5">
            <p className="text-xs text-gray-500">$0</p>
            <p className="text-xs font-bold text-sovereign-gold">$87.32 saved</p>
            <p className="text-xs text-gray-500">$150</p>
          </div>
          
          <Button
            className="w-full bg-sovereign-gold hover:bg-amber-500 text-midnight-onyx shadow-md"
            onClick={() => setLocation("/roundup-savings")}
          >
            <i className="ri-arrow-right-up-line mr-1"></i>
            Boost Your Savings
          </Button>
        </Card>
      </div>
      

      {/* Offers & Rewards */}
      <div className="mt-8 px-4 py-5 bg-white rounded-lg mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Offers & Rewards</h2>
          <button className="text-sovereign-gold hover:text-amber-600 text-sm font-medium transition-colors min-h-11 inline-flex items-center px-2 -mr-2 shrink-0">
            See All
          </button>
        </div>
        
        <div className="flex overflow-x-auto space-x-6 pb-6 -mx-4 px-4 scrollbar-hide">
          {offers.map((offer, index) => (
            <OfferCard
              key={index}
              image={offer.image}
              title={offer.title}
              description={offer.description}
            />
          ))}
        </div>
      </div>

      {/* Refer Friend */}
      <Card className="mt-2 mx-4 mb-6 overflow-hidden border-none shadow-lg">
        <div className="bg-gradient-to-r from-sovereign-gold to-amber-400 p-5 text-midnight-onyx">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="font-bold text-xl mb-1">Refer & Earn $10</h3>
              <p className="text-sm text-midnight-onyx/80 mb-4">For every friend who joins VID</p>
              <button className="mt-1 bg-white text-midnight-onyx px-5 py-2.5 rounded-lg font-medium text-sm hover:bg-gray-100 transition-colors shadow-md">
                Invite Friends
              </button>
            </div>
            <div className="w-24 h-24 flex-shrink-0 flex items-center justify-center bg-white/30 rounded-full">
              <i className="ri-gift-line text-6xl text-midnight-onyx"></i>
            </div>
          </div>
        </div>
      </Card>
      
      {/* Add Money Modal */}
      {showAddMoneyModal && (
        <AddMoneyModal 
          onClose={handleCloseAddMoney} 
          onSuccess={handleAddMoneySuccess} 
        />
      )}
    </div>
  );
}
