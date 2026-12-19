import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";

// Types
export interface Offer {
  id: string;
  title: string;
  description: string;
  type: "cashback" | "discount" | "reward";
  value: number;
  merchantName: string;
  merchantLogo: string;
  expiresAt: Date | null;
  isNew?: boolean;
}

export interface CashbackOffer extends Offer {
  percentage: number;
  maxAmount: number;
  category: string;
}

export interface DiscountOffer extends Offer {
  code: string;
  terms: string[];
}

export interface RewardLevel {
  id: string;
  name: string;
  pointsRequired: number;
  benefits: string[];
  color: string;
  currentLevel: boolean;
}

export interface RewardHistory {
  id: string;
  title: string;
  points: number;
  date: Date;
  transactionType: "earned" | "redeemed";
}

// Sample data
const offersData: (CashbackOffer | DiscountOffer)[] = [
  {
    id: "o1",
    title: "20% Cashback",
    description: "Earn 20% cashback on your next purchase",
    type: "cashback",
    value: 20,
    merchantName: "Amazon",
    merchantLogo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/2560px-Amazon_logo.svg.png",
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 days from now
    percentage: 20,
    maxAmount: 50,
    category: "Shopping",
    isNew: true,
  },
  {
    id: "o2",
    title: "$15 Off",
    description: "Get $15 off your next meal",
    type: "discount",
    value: 15,
    merchantName: "Grubhub",
    merchantLogo: "https://cdn.freebiesupply.com/logos/large/2x/grubhub-1-logo-png-transparent.png",
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14), // 14 days from now
    code: "EAT15NOW",
    terms: [
      "Minimum order of $30 required",
      "Valid for first-time customers only",
      "Cannot be combined with other offers",
    ],
  },
  {
    id: "o3",
    title: "10% Cashback",
    description: "Earn 10% cashback on movie tickets",
    type: "cashback",
    value: 10,
    merchantName: "AMC Theatres",
    merchantLogo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/AMC_Theatres_logo.svg/2560px-AMC_Theatres_logo.svg.png",
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days from now
    percentage: 10,
    maxAmount: 25,
    category: "Entertainment",
  },
  {
    id: "o4",
    title: "25% Off",
    description: "Save 25% on your next coffee",
    type: "discount",
    value: 25,
    merchantName: "Starbucks",
    merchantLogo: "https://upload.wikimedia.org/wikipedia/en/thumb/d/d3/Starbucks_Corporation_Logo_2011.svg/1200px-Starbucks_Corporation_Logo_2011.svg.png",
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10), // 10 days from now
    code: "COFFEE25",
    terms: [
      "Valid on any size coffee",
      "One redemption per customer",
      "Valid at participating locations only",
    ],
    isNew: true,
  },
];

const rewardLevelsData: RewardLevel[] = [
  {
    id: "l1",
    name: "Silver",
    pointsRequired: 0,
    benefits: [
      "Basic cashback rate: 0.5%",
      "Access to standard offers",
      "Email support",
    ],
    color: "bg-gray-200 text-gray-800",
    currentLevel: false,
  },
  {
    id: "l2",
    name: "Gold",
    pointsRequired: 1000,
    benefits: [
      "Enhanced cashback rate: 1%",
      "Priority customer support",
      "Special monthly offers",
      "No foreign transaction fees",
    ],
    color: "bg-yellow-100 text-yellow-800",
    currentLevel: true,
  },
  {
    id: "l3",
    name: "Platinum",
    pointsRequired: 5000,
    benefits: [
      "Premium cashback rate: 2%",
      "24/7 concierge service",
      "Exclusive event invitations",
      "Airport lounge access (4x per year)",
      "Free subscription to premium services",
    ],
    color: "bg-indigo-100 text-indigo-800",
    currentLevel: false,
  },
  {
    id: "l4",
    name: "Diamond",
    pointsRequired: 10000,
    benefits: [
      "Elite cashback rate: 3%",
      "Dedicated account manager",
      "Unlimited airport lounge access",
      "Premium travel insurance",
      "Exclusive partner benefits",
      "Enhanced purchase protection",
    ],
    color: "bg-blue-100 text-blue-800",
    currentLevel: false,
  },
];

const rewardHistoryData: RewardHistory[] = [
  {
    id: "h1",
    title: "Purchase at Amazon",
    points: 250,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    transactionType: "earned",
  },
  {
    id: "h2",
    title: "Movie Ticket Discount",
    points: -500,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
    transactionType: "redeemed",
  },
  {
    id: "h3",
    title: "Monthly Bonus",
    points: 100,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10), // 10 days ago
    transactionType: "earned",
  },
  {
    id: "h4",
    title: "Referral Bonus",
    points: 500,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15), // 15 days ago
    transactionType: "earned",
  },
  {
    id: "h5",
    title: "Free Coffee Voucher",
    points: -200,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20), // 20 days ago
    transactionType: "redeemed",
  },
];

// Format date
const formatDate = (date: Date | null): string => {
  if (!date) return "No expiration";
  
  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  };
  
  return new Intl.DateTimeFormat('en-US', options).format(date);
};

// Calculate days remaining
const getDaysRemaining = (date: Date | null): number | null => {
  if (!date) return null;
  
  const now = new Date();
  const diffTime = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays > 0 ? diffDays : 0;
};

// Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format relative time
const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffInDays === 0) {
    return "Today";
  } else if (diffInDays === 1) {
    return "Yesterday";
  } else if (diffInDays < 30) {
    return `${diffInDays} days ago`;
  } else {
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }
};

// Reward Progress Component
const RewardProgress = ({ 
  currentPoints,
  nextLevel,
  currentLevelPoints,
}: { 
  currentPoints: number;
  nextLevel: RewardLevel | null;
  currentLevelPoints: number;
}) => {
  const percentage = nextLevel 
    ? Math.min(
        Math.round(((currentPoints - currentLevelPoints) / (nextLevel.pointsRequired - currentLevelPoints)) * 100),
        100
      )
    : 100;
  
  const pointsToNextLevel = nextLevel 
    ? nextLevel.pointsRequired - currentPoints 
    : 0;
  
  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="text-center mb-4">
          <h3 className="text-lg font-bold mb-1">Your Reward Points</h3>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold"
          >
            {currentPoints.toLocaleString()}
          </motion.div>
          {nextLevel && (
            <p className="text-sm text-gray-500 mt-1">
              {pointsToNextLevel.toLocaleString()} points until {nextLevel.name}
            </p>
          )}
        </div>
        
        <div className="relative pt-1">
          <div className="mb-1 flex justify-between items-center">
            <span className="text-xs font-semibold text-gray-700">{currentLevelPoints.toLocaleString()}</span>
            <span className="text-xs font-semibold text-gray-700">
              {nextLevel ? nextLevel.pointsRequired.toLocaleString() : currentLevelPoints.toLocaleString()}
            </span>
          </div>
          <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600"
            ></motion.div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Reward Level Component
const RewardLevelItem = ({ 
  level, 
  isNextLevel 
}: { 
  level: RewardLevel; 
  isNextLevel: boolean;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`p-4 rounded-lg border ${level.currentLevel ? 'border-blue-300 shadow-md' : 'border-gray-200'} mb-3 last:mb-0`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <Badge variant="outline" className={`mr-2 ${level.color}`}>
            {level.name}
          </Badge>
          {level.currentLevel && (
            <Badge className="bg-blue-500 text-white">Current</Badge>
          )}
          {isNextLevel && !level.currentLevel && (
            <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
              Next Level
            </Badge>
          )}
        </div>
        <span className="text-sm font-medium">
          {level.pointsRequired.toLocaleString()} points
        </span>
      </div>
      
      <div className="space-y-1 mb-3">
        {level.benefits.map((benefit, index) => (
          <div key={index} className="flex items-start">
            <i className="ri-check-line text-green-600 mr-2 mt-0.5"></i>
            <p className="text-sm text-gray-700">{benefit}</p>
          </div>
        ))}
      </div>
      
      {!level.currentLevel && (
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs"
        >
          View Details
        </Button>
      )}
    </motion.div>
  );
};

// Offer Card Component
const OfferCard = ({ 
  offer, 
  onSelect 
}: { 
  offer: CashbackOffer | DiscountOffer; 
  onSelect: (offer: CashbackOffer | DiscountOffer) => void;
}) => {
  const daysRemaining = getDaysRemaining(offer.expiresAt);
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-xl overflow-hidden shadow-md border border-gray-100 flex flex-col h-full"
      onClick={() => onSelect(offer)}
    >
      <div className="relative h-28 bg-gray-100 flex items-center justify-center p-4">
        <img 
          src={offer.merchantLogo} 
          alt={offer.merchantName} 
          className="max-h-full max-w-full object-contain"
        />
        {offer.isNew && (
          <Badge className="absolute top-2 right-2 bg-green-500 text-white">
            New
          </Badge>
        )}
      </div>
      
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold">{offer.title}</h3>
          <Badge variant="outline" className={offer.type === "cashback" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"}>
            {offer.type === "cashback" ? "Cashback" : "Discount"}
          </Badge>
        </div>
        
        <p className="text-sm text-gray-600 mb-3">{offer.description}</p>
        
        {offer.type === "cashback" && (
          <div className="text-sm mb-3">
            <p className="font-medium">
              {(offer as CashbackOffer).percentage}% up to {formatCurrency((offer as CashbackOffer).maxAmount)}
            </p>
          </div>
        )}
        
        <div className="text-xs text-gray-500 mt-auto">
          <div className="flex justify-between">
            <span>{offer.merchantName}</span>
            {daysRemaining !== null && (
              <span className={daysRemaining < 3 ? "text-red-500 font-medium" : ""}>
                {daysRemaining === 0 ? "Expires today" : `${daysRemaining} days left`}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Offer Details Component
const OfferDetails = ({ 
  offer, 
  onClose, 
  onRedeem 
}: { 
  offer: CashbackOffer | DiscountOffer | null;
  onClose: () => void;
  onRedeem: (offer: CashbackOffer | DiscountOffer) => void;
}) => {
  if (!offer) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="mb-4">
        <CardHeader className="pb-0">
          <div className="flex justify-between">
            <div>
              <CardTitle>{offer.title}</CardTitle>
              <CardDescription>{offer.description}</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <i className="ri-close-line"></i>
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="pt-4">
          <div className="flex items-center mb-4">
            <div className="w-16 h-16 bg-gray-100 rounded-lg mr-4 flex items-center justify-center p-2">
              <img 
                src={offer.merchantLogo} 
                alt={offer.merchantName} 
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div>
              <h3 className="font-medium">{offer.merchantName}</h3>
              <Badge variant="outline" className={offer.type === "cashback" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"}>
                {offer.type === "cashback" ? "Cashback" : "Discount"}
              </Badge>
            </div>
          </div>
          
          {offer.type === "cashback" ? (
            <div className="space-y-3 mb-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-sm">Cashback Rate</h4>
                    <p className="text-2xl font-bold text-blue-700">{(offer as CashbackOffer).percentage}%</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Maximum Cashback</h4>
                    <p className="text-2xl font-bold text-blue-700">{formatCurrency((offer as CashbackOffer).maxAmount)}</p>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-1">Category</h4>
                <Badge className="bg-gray-100 text-gray-800">
                  {(offer as CashbackOffer).category}
                </Badge>
              </div>
            </div>
          ) : (
            <div className="space-y-3 mb-4">
              <div className="bg-purple-50 p-3 rounded-lg">
                <h4 className="font-medium text-sm mb-1">Discount Code</h4>
                <div className="flex">
                  <div className="bg-white border border-purple-200 rounded-l-lg p-2 flex-1 font-mono font-medium text-purple-700">
                    {(offer as DiscountOffer).code}
                  </div>
                  <Button variant="outline" className="rounded-l-none border-l-0">
                    Copy
                  </Button>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-1">Terms & Conditions</h4>
                <ul className="space-y-1">
                  {(offer as DiscountOffer).terms.map((term, index) => (
                    <li key={index} className="text-sm text-gray-700 flex">
                      <i className="ri-checkbox-circle-line text-purple-700 mr-2 flex-shrink-0 mt-0.5"></i>
                      <span>{term}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          
          <div>
            <h4 className="font-medium text-sm mb-1">Expiration</h4>
            <p className="text-sm text-gray-700">
              {offer.expiresAt 
                ? `Expires on ${formatDate(offer.expiresAt)}` 
                : "No expiration date"
              }
            </p>
          </div>
        </CardContent>
        
        <CardFooter className="border-t pt-4">
          <Button 
            className="w-full bg-black hover:bg-gray-800"
            onClick={() => onRedeem(offer)}
          >
            {offer.type === "cashback" ? "Shop Now" : "Redeem Offer"}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

// Reward History Item Component
const RewardHistoryItem = ({ history }: { history: RewardHistory }) => {
  const isEarned = history.transactionType === "earned";
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center justify-between p-3 border-b last:border-b-0"
    >
      <div className="flex items-center">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
          isEarned ? "bg-green-100" : "bg-red-100"
        }`}>
          <i className={`${
            isEarned ? "ri-add-line text-green-600" : "ri-subtract-line text-red-600"
          } text-lg`}></i>
        </div>
        <div>
          <p className="font-medium">{history.title}</p>
          <p className="text-xs text-gray-500">{formatRelativeTime(history.date)}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-bold ${isEarned ? "text-green-600" : "text-red-600"}`}>
          {isEarned ? `+${history.points}` : history.points} pts
        </p>
      </div>
    </motion.div>
  );
};

// Main Rewards & Loyalty Component
export default function RewardsLoyalty() {
  const [offers] = useState<(CashbackOffer | DiscountOffer)[]>(offersData);
  const [rewardLevels] = useState<RewardLevel[]>(rewardLevelsData);
  const [rewardHistory] = useState<RewardHistory[]>(rewardHistoryData);
  const [selectedOffer, setSelectedOffer] = useState<CashbackOffer | DiscountOffer | null>(null);
  
  const { toast } = useToast();
  
  // Current points and levels
  const currentPoints = 2450;
  const currentLevel = rewardLevels.find(level => level.currentLevel);
  const currentLevelIndex = rewardLevels.findIndex(level => level.currentLevel);
  const nextLevel = currentLevelIndex < rewardLevels.length - 1 
    ? rewardLevels[currentLevelIndex + 1] 
    : null;
  const currentLevelPoints = currentLevel?.pointsRequired || 0;
  
  // Handle offer selection
  const handleOfferSelect = (offer: CashbackOffer | DiscountOffer) => {
    setSelectedOffer(offer);
  };
  
  // Handle offer redemption
  const handleOfferRedeem = (offer: CashbackOffer | DiscountOffer) => {
    toast({
      title: "Offer Activated",
      description: `You've successfully activated the ${offer.title} offer from ${offer.merchantName}`,
    });
    setSelectedOffer(null);
  };
  
  return (
    <Tabs defaultValue="offers" className="w-full">
      <TabsList className="grid w-full grid-cols-3 bg-gray-100 rounded-lg h-auto">
        <TabsTrigger value="offers" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
          <i className="ri-gift-line mr-1.5"></i>Offers
        </TabsTrigger>
        <TabsTrigger value="tiers" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
          <i className="ri-vip-crown-line mr-1.5"></i>Tiers
        </TabsTrigger>
        <TabsTrigger value="history" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
          <i className="ri-history-line mr-1.5"></i>History
        </TabsTrigger>
      </TabsList>
      
      {/* Offers Tab */}
      <TabsContent value="offers" className="mt-4">
        <AnimatePresence>
          {selectedOffer ? (
            <OfferDetails 
              offer={selectedOffer} 
              onClose={() => setSelectedOffer(null)}
              onRedeem={handleOfferRedeem}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <RewardProgress 
                currentPoints={currentPoints}
                nextLevel={nextLevel}
                currentLevelPoints={currentLevelPoints}
              />
              
              <h2 className="text-xl font-bold mb-4">Available Offers</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {offers.map(offer => (
                  <OfferCard 
                    key={offer.id} 
                    offer={offer} 
                    onSelect={handleOfferSelect}
                  />
                ))}
              </div>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">How to Earn More Rewards</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                        <i className="ri-bank-card-line text-blue-700"></i>
                      </div>
                      <div>
                        <h4 className="font-medium">Everyday Spending</h4>
                        <p className="text-sm text-gray-600">Earn 1 point for every $1 spent on your VID Card.</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                        <i className="ri-user-add-line text-blue-700"></i>
                      </div>
                      <div>
                        <h4 className="font-medium">Referrals</h4>
                        <p className="text-sm text-gray-600">Earn 500 points for every friend who joins VID using your referral code.</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                        <i className="ri-store-line text-blue-700"></i>
                      </div>
                      <div>
                        <h4 className="font-medium">Partner Merchants</h4>
                        <p className="text-sm text-gray-600">Earn up to 5x points when shopping at our partner merchants.</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </TabsContent>
      
      {/* Tiers Tab */}
      <TabsContent value="tiers" className="mt-4">
        <RewardProgress 
          currentPoints={currentPoints}
          nextLevel={nextLevel}
          currentLevelPoints={currentLevelPoints}
        />
        
        <h2 className="text-xl font-bold mb-4">Reward Tiers</h2>
        <div className="space-y-1">
          {rewardLevels.map((level, index) => (
            <RewardLevelItem 
              key={level.id} 
              level={level} 
              isNextLevel={index === currentLevelIndex + 1}
            />
          ))}
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="mt-6"
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Have Questions?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                  <i className="ri-question-line text-blue-700"></i>
                </div>
                <div>
                  <h4 className="font-medium">How do I upgrade to the next tier?</h4>
                  <p className="text-sm text-gray-600">Simply earn the required points through transactions and referrals to automatically advance to the next tier level.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                  <i className="ri-time-line text-blue-700"></i>
                </div>
                <div>
                  <h4 className="font-medium">How long do my points last?</h4>
                  <p className="text-sm text-gray-600">Your points are valid for 12 months from the date they were earned.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                  <i className="ri-arrow-down-line text-blue-700"></i>
                </div>
                <div>
                  <h4 className="font-medium">Can I be downgraded?</h4>
                  <p className="text-sm text-gray-600">Your tier status is reviewed every 6 months. You must maintain the minimum point requirement to stay at your current tier level.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </TabsContent>
      
      {/* History Tab */}
      <TabsContent value="history" className="mt-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Points Activity</CardTitle>
                <CardDescription>Your rewards history</CardDescription>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">{currentPoints.toLocaleString()}</p>
                <p className="text-xs text-gray-500">Available points</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {rewardHistory.map(history => (
                <RewardHistoryItem key={history.id} history={history} />
              ))}
            </div>
          </CardContent>
          <CardFooter className="flex justify-center border-t pt-4">
            <Button variant="outline">
              View More History <i className="ri-arrow-down-s-line ml-1"></i>
            </Button>
          </CardFooter>
        </Card>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Points Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total earned (lifetime)</span>
                  <span className="font-medium">8,950 pts</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Redeemed (lifetime)</span>
                  <span className="font-medium">6,500 pts</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Expired</span>
                  <span className="font-medium">0 pts</span>
                </div>
                <div className="pt-2 border-t mt-2">
                  <div className="flex justify-between font-medium">
                    <span>Current balance</span>
                    <span>{currentPoints.toLocaleString()} pts</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Redemption Options</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-2 flex-shrink-0">
                      <i className="ri-money-dollar-box-line text-blue-700 text-sm"></i>
                    </div>
                    <span>Cash Back</span>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs">
                    500 pts = $5
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-2 flex-shrink-0">
                      <i className="ri-coupon-line text-blue-700 text-sm"></i>
                    </div>
                    <span>Gift Cards</span>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs">
                    View Options
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-2 flex-shrink-0">
                      <i className="ri-shopping-bag-line text-blue-700 text-sm"></i>
                    </div>
                    <span>Merchandise</span>
                  </div>
                  <Button variant="outline" size="sm" className="text-xs">
                    View Rewards
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </TabsContent>
    </Tabs>
  );
}