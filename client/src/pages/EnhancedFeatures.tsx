import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext";
import AppHeader from "@/components/AppHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

// Import all our new components
import NotificationCenter from "@/components/NotificationCenter";
import FinancialManagement from "@/components/FinancialManagement";
import SocialPayments from "@/components/SocialPayments";
import RewardsLoyalty from "@/components/RewardsLoyalty";
import AdvancedSearch from "@/components/AdvancedSearch";
import AccessibilityFeatures from "@/components/AccessibilityFeatures";

// Import our newly created enhancement components
import { AccessibilityToggle, useAccessibilityPreferences } from "@/components/AccessibilityToggle";
import { SecurityIndicator } from "@/components/SecurityIndicator";
import { HapticButton } from "@/components/HapticButton";
import { SpendingInsights } from "@/components/SpendingInsights";
import { BillSplitting } from "@/components/BillSplitting";
import { 
  BalanceSkeleton, 
  TransactionSkeleton, 
  DailyRewardsSkeleton 
} from "@/components/SkeletonLoaders";

export default function EnhancedFeatures() {
  const { navigate } = useAppContext();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("finance");
  
  // Fetch user profile and wallet data from API
  const { data: profile } = useQuery<{
    id: number;
    username: string;
    rewardPoints: number;
  }>({
    queryKey: ["/api/user/profile"],
    staleTime: 60000,
  });
  
  const { data: walletData } = useQuery<{
    balance: number;
    percentChange: number;
  }>({
    queryKey: ["/api/wallet"],
    staleTime: 60000,
  });

  return (
    <div className="flex-1 pb-20">
      {/* Header with Accessibility and Notification buttons */}
      <header className="bg-black text-white">
        <div className="px-4 pt-12 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <a 
                href="/"
                className="text-white p-1 mr-2 inline-flex min-w-11 min-h-11 items-center justify-center" aria-label="Back to home"
              >
                <i className="ri-arrow-left-line text-xl"></i>
              </a>
              <h1 className="text-lg sm:text-xl font-bold min-w-0">
                <i className="ri-apps-2-line mr-2"></i>
                Enhanced Features
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <AccessibilityFeatures />
              <NotificationCenter />
            </div>
          </div>
        </div>
      </header>
      
      {/* Main content with tabs */}
      <div className="p-4">
        {/* Direct tab selection buttons - Fixed version */}
        <div className="mb-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide bg-gray-100 p-1 rounded-lg sm:grid sm:grid-cols-5">
            <Button 
              variant={activeTab === "finance" ? "default" : "ghost"} 
              onClick={() => setActiveTab("finance")}
              className={`flex flex-col items-center h-16 min-w-[72px] shrink-0 sm:min-w-0 ${activeTab === "finance" ? "bg-white text-black shadow-sm" : "bg-transparent text-gray-600"}`}
            >
              <i className="ri-money-dollar-circle-line text-lg"></i>
              <span className="text-xs mt-1">Finance</span>
            </Button>
            <Button 
              variant={activeTab === "social" ? "default" : "ghost"} 
              onClick={() => setActiveTab("social")}
              className={`flex flex-col items-center h-16 min-w-[72px] shrink-0 sm:min-w-0 ${activeTab === "social" ? "bg-white text-black shadow-sm" : "bg-transparent text-gray-600"}`}
            >
              <i className="ri-group-line text-lg"></i>
              <span className="text-xs mt-1">Social Pay</span>
            </Button>
            <Button 
              variant={activeTab === "rewards" ? "default" : "ghost"} 
              onClick={() => setActiveTab("rewards")}
              className={`flex flex-col items-center h-16 min-w-[72px] shrink-0 sm:min-w-0 ${activeTab === "rewards" ? "bg-white text-black shadow-sm" : "bg-transparent text-gray-600"}`}
            >
              <i className="ri-gift-line text-lg"></i>
              <span className="text-xs mt-1">Rewards</span>
            </Button>
            <Button 
              variant={activeTab === "search" ? "default" : "ghost"} 
              onClick={() => setActiveTab("search")}
              className={`flex flex-col items-center h-16 min-w-[72px] shrink-0 sm:min-w-0 ${activeTab === "search" ? "bg-white text-black shadow-sm" : "bg-transparent text-gray-600"}`}
            >
              <i className="ri-search-line text-lg"></i>
              <span className="text-xs mt-1">Search</span>
            </Button>
            <Button 
              variant={activeTab === "features" ? "default" : "ghost"} 
              onClick={() => setActiveTab("features")}
              className={`flex flex-col items-center h-16 min-w-[72px] shrink-0 sm:min-w-0 ${activeTab === "features" ? "bg-white text-black shadow-sm" : "bg-transparent text-gray-600"}`}
            >
              <i className="ri-star-line text-lg"></i>
              <span className="text-xs mt-1">Features</span>
            </Button>
          </div>
        </div>
        
        <Tabs 
          defaultValue="finance" 
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full hidden"
        >
          <div className="overflow-x-auto pb-2">
            <TabsList className="bg-gray-100 h-12 p-1">
              <TabsTrigger 
                value="finance" 
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs md:text-sm"
              >
                <i className="ri-money-dollar-circle-line mr-1.5"></i>
                Finance
              </TabsTrigger>
              <TabsTrigger 
                value="social" 
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs md:text-sm"
              >
                <i className="ri-group-line mr-1.5"></i>
                Social Pay
              </TabsTrigger>
              <TabsTrigger 
                value="rewards" 
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs md:text-sm"
              >
                <i className="ri-gift-line mr-1.5"></i>
                Rewards
              </TabsTrigger>
              <TabsTrigger 
                value="search" 
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs md:text-sm"
              >
                <i className="ri-search-line mr-1.5"></i>
                Search
              </TabsTrigger>
            </TabsList>
          </div>
          
        </Tabs>
        
        {/* Custom content display based on active tab */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Financial Management Tab */}
            {activeTab === "finance" && (
              <div className="mt-4">
                <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white mb-6">
                  <CardHeader className="pb-2">
                    <CardTitle>Financial Management</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4">
                      Track your expenses, set budgets, and manage your savings goals all in one place.
                    </p>
                    <p className="text-sm text-blue-100">
                      New features to help you take control of your finances.
                    </p>
                  </CardContent>
                </Card>
                
                <FinancialManagement />
              </div>
            )}
            
            {/* Social Payments Tab */}
            {activeTab === "social" && (
              <div className="mt-4">
                <Card className="bg-gradient-to-r from-green-600 to-teal-600 text-white mb-6">
                  <CardHeader className="pb-2">
                    <CardTitle>Social Payments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4">
                      Send money to friends, split bills, and manage payment requests effortlessly.
                    </p>
                    <p className="text-sm text-green-100">
                      Simplify group expenses and share costs with friends.
                    </p>
                  </CardContent>
                </Card>
                
                <SocialPayments />
              </div>
            )}
            
            {/* Rewards & Loyalty Tab */}
            {activeTab === "rewards" && (
              <div className="mt-4">
                <Card className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white mb-6">
                  <CardHeader className="pb-2">
                    <CardTitle>Rewards & Loyalty</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4">
                      Discover exclusive offers, track your rewards, and unlock premium benefits.
                    </p>
                    <p className="text-sm text-yellow-100">
                      You have {profile?.rewardPoints || 2450} reward points to redeem.
                    </p>
                  </CardContent>
                </Card>
                
                <RewardsLoyalty />
              </div>
            )}
            
            {/* Advanced Search Tab */}
            {activeTab === "search" && (
              <div className="mt-4">
                <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white mb-6">
                  <CardHeader className="pb-2">
                    <CardTitle>Advanced Search</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4">
                      Find any transaction with powerful filters and natural language search.
                    </p>
                    <p className="text-sm text-purple-100">
                      Search by date, amount, category, or just type what you're looking for.
                    </p>
                  </CardContent>
                </Card>
                
                <AdvancedSearch />
              </div>
            )}
            
            {/* New Enhanced Features Tab */}
            {activeTab === "features" && (
              <div className="mt-4">
                <Card className="bg-gradient-to-r from-teal-600 to-blue-600 text-white mb-6">
                  <CardHeader className="pb-2">
                    <CardTitle>Enhanced Features</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4">
                      Explore our latest enhancements designed to provide a better user experience.
                    </p>
                    <p className="text-sm text-blue-100">
                      From accessibility features to advanced financial insights - everything you need for a better experience.
                    </p>
                  </CardContent>
                </Card>
                
                <div className="space-y-8">
                  {/* Security Indicator */}
                  <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-4">Security Indicator</h3>
                    <p className="text-gray-600 mb-4">
                      Visual indicators that help users understand the security level of their transactions.
                    </p>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex flex-col space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Standard Security:</span>
                          <SecurityIndicator securityLevel="standard" />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Verified Security:</span>
                          <SecurityIndicator securityLevel="verified" />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Enhanced Security:</span>
                          <SecurityIndicator securityLevel="enhanced" />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Spending Insights */}
                  <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-2">Spending Insights</h3>
                    <p className="text-gray-600 mb-4">
                      Visual representations of your spending patterns to help you make better financial decisions.
                    </p>
                    <SpendingInsights />
                  </div>
                  
                  {/* Bill Splitting */}
                  <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-2">Bill Splitting</h3>
                    <p className="text-gray-600 mb-4">
                      Split expenses with friends and family quickly and easily.
                    </p>
                    <BillSplitting />
                  </div>
                  
                  {/* Skeleton Loaders Demo */}
                  <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-2">Skeleton Loaders</h3>
                    <p className="text-gray-600 mb-4">
                      Loading placeholders that improve perceived performance and reduce user frustration.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium mb-2">Transaction Skeleton</h4>
                        <TransactionSkeleton />
                        <TransactionSkeleton />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium mb-2">Balance Skeleton</h4>
                        <BalanceSkeleton />
                      </div>
                    </div>
                  </div>
                  
                  {/* Enhanced Toast Demo */}
                  <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-2">Enhanced Notifications</h3>
                    <p className="text-gray-600 mb-4">
                      Rich notifications with sound effects and animations for important updates.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <HapticButton
                        onClick={() => toast({
                          title: "Success",
                          description: "Your payment was successful!",
                          variant: "default"
                        })}
                        className="p-2 bg-green-50 text-green-600 border border-green-100 rounded-lg text-center"
                      >
                        Show Success
                      </HapticButton>
                      <HapticButton
                        onClick={() => toast({
                          title: "Error",
                          description: "Something went wrong. Please try again.",
                          variant: "destructive"
                        })}
                        className="p-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-center"
                      >
                        Show Error
                      </HapticButton>
                      <HapticButton
                        onClick={() => toast({
                          title: "Warning",
                          description: "Your account balance is low.",
                          variant: "default"
                        })}
                        className="p-2 bg-yellow-50 text-yellow-600 border border-yellow-100 rounded-lg text-center"
                      >
                        Show Warning
                      </HapticButton>
                      <HapticButton
                        onClick={() => toast({
                          title: "Info",
                          description: "A new feature is available!",
                        })}
                        className="p-2 bg-blue-50 text-blue-600 border border-blue-100 rounded-lg text-center"
                      >
                        Show Info
                      </HapticButton>
                    </div>
                  </div>
                  
                  {/* Haptic Feedback Demo */}
                  <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-2">Haptic Feedback</h3>
                    <p className="text-gray-600 mb-4">
                      Tactile feedback for user interactions to improve usability and engagement.
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      <HapticButton
                        className="p-3 bg-gray-100 rounded-lg text-center"
                        intensity="light"
                      >
                        Light Haptic
                      </HapticButton>
                      <HapticButton
                        className="p-3 bg-gray-100 rounded-lg text-center"
                        intensity="medium"
                      >
                        Medium Haptic
                      </HapticButton>
                      <HapticButton
                        className="p-3 bg-gray-100 rounded-lg text-center"
                        intensity="heavy"
                      >
                        Heavy Haptic
                      </HapticButton>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        
        {/* Return to home button */}
        <div className="mt-8 text-center">
          <a href="/" className="inline-block">
            <Button
              variant="outline"
              className="mx-auto"
            >
              <i className="ri-home-line mr-1.5"></i>
              Return to Home
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}