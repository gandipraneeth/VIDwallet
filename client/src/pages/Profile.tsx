import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import AppHeader from "@/components/AppHeader";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Define user profile type
interface UserProfile {
  id: number;
  name: string;
  avatar: string;
  upiId: string;
  email: string;
  phone: string;
  rewardPoints: number;
}

import { 
  Card, 
  CardContent, 
  CardDescription,
  CardFooter,
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";

// Profile option component
type ProfileOptionProps = {
  icon: string;
  iconColor: string;
  label: string;
  description?: string;
  rightContent?: React.ReactNode;
  onClick: () => void;
  isLogout?: boolean;
  badge?: string;
};

const ProfileOption = ({ 
  icon, 
  iconColor, 
  label, 
  description,
  rightContent, 
  onClick, 
  isLogout,
  badge
}: ProfileOptionProps) => {
  // Support for Royal Reserve color scheme
  const safeColorClass = ['blue', 'red', 'green', 'yellow', 'purple', 'pink', 'indigo', 'gray', 'amber-500', 'amber-600'].includes(iconColor) 
    ? iconColor 
    : 'gray';
    
  return (
    <motion.div
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
    >
      <button 
        onClick={onClick}
        className={`w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors rounded-lg ${isLogout ? "text-red-500" : ""}`}
      >
        <div className="flex items-center">
          <div className={`w-10 h-10 rounded-full bg-${safeColorClass}-100 flex items-center justify-center mr-3 shadow-sm`}>
            <i className={`${icon} text-${safeColorClass}-600`}></i>
          </div>
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-2">
              <span className="font-medium">{label}</span>
              {badge && (
                <Badge variant="outline" className="text-xs bg-amber-50 text-amber-600 border-amber-200">
                  {badge}
                </Badge>
              )}
            </div>
            {description && <span className="text-xs text-gray-500 mt-0.5">{description}</span>}
          </div>
        </div>
        {rightContent || (
          <div className="text-gray-400">
            <i className="ri-arrow-right-s-line text-lg"></i>
          </div>
        )}
      </button>
    </motion.div>
  );
};

// Profile section component
type ProfileSectionProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

const ProfileSection = ({ title, description, children }: ProfileSectionProps) => (
  <Card className="shadow-sm hover:shadow-md transition-shadow overflow-hidden">
    <CardHeader className="p-4 pb-2">
      <CardTitle className="text-base font-bold tracking-tight">{title}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
    </CardHeader>
    <CardContent className="divide-y divide-gray-100 px-0">
      {children}
    </CardContent>
  </Card>
);

// Personal information component
function PersonalInformationTab() {
  const { toast } = useToast();
  const [activeNotifications, setActiveNotifications] = useState(true);
  
  const saveChanges = () => {
    toast({
      title: "Changes saved",
      description: "Your personal information has been updated",
    });
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medium">Basic Information</CardTitle>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Full Name</label>
            <input 
              type="text" 
              defaultValue="Vikram Singh"
              className="border rounded-lg p-2 focus:ring-2 focus:ring-black/5 outline-none"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Email Address</label>
            <input 
              type="email" 
              defaultValue="vikram.singh@example.com"
              className="border rounded-lg p-2 focus:ring-2 focus:ring-black/5 outline-none"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Phone Number</label>
            <input 
              type="tel" 
              defaultValue="(212) 555-1234"
              className="border rounded-lg p-2 focus:ring-2 focus:ring-black/5 outline-none"
            />
          </div>
        </CardContent>
        <CardFooter className="border-t pt-4 flex justify-end">
          <Button onClick={saveChanges} className="bg-sovereign-gold hover:bg-amber-500 text-midnight-onyx">
            Save Changes
          </Button>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medium">Notification Settings</CardTitle>
          <CardDescription>Control how you receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Push Notifications</h4>
              <p className="text-sm text-gray-500">Receive alerts on your device</p>
            </div>
            <Switch 
              checked={activeNotifications} 
              onCheckedChange={setActiveNotifications}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Email Notifications</h4>
              <p className="text-sm text-gray-500">Receive updates via email</p>
            </div>
            <Switch checked={true} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Transaction Alerts</h4>
              <p className="text-sm text-gray-500">Get notified about payments</p>
            </div>
            <Switch checked={true} />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function SecurityTab() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medium">Security Settings</CardTitle>
          <CardDescription>Manage your account security</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Password</h4>
              <Button variant="ghost" size="sm" className="text-amber-600 hover:text-amber-700">
                Change
              </Button>
            </div>
            <div className="bg-gray-100 p-2 rounded-lg text-gray-500 flex items-center">
              <i className="ri-lock-line mr-2"></i>
              ••••••••••••
            </div>
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Two-Factor Authentication</h4>
              <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Enabled</Badge>
            </div>
            <div className="text-sm text-gray-500">
              Your account is protected with an additional layer of security
            </div>
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Active Sessions</h4>
              <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">2 Devices</Badge>
            </div>
            <div className="text-sm text-gray-500">
              Manage devices where you're currently logged in
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medium">Privacy Settings</CardTitle>
          <CardDescription>Control your data and privacy</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Location Data</h4>
              <p className="text-sm text-gray-500">Allow app to access your location</p>
            </div>
            <Switch checked={true} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Data Analytics</h4>
              <p className="text-sm text-gray-500">Help improve VID with usage data</p>
            </div>
            <Switch checked={true} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Personalized Offers</h4>
              <p className="text-sm text-gray-500">Receive offers based on your activity</p>
            </div>
            <Switch checked={true} />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Profile() {
  const { toast } = useToast();
  const { navigate } = useAppContext();
  const [activeTab, setActiveTab] = useState("profile");
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);

  // Fetch user profile
  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/user/profile"],
    staleTime: 60000,
  });

  const handleLogout = () => {
    toast({
      title: "Logged out",
      description: "You have been successfully logged out",
    });
  };

  const handleOptionClick = (option: string) => {
    if (option === "Personal Information") {
      setShowPersonalInfo(true);
      setShowSecurity(false);
    } else if (option === "Security & Privacy") {
      setShowSecurity(true);
      setShowPersonalInfo(false);
    } else {
      // Reset any open detailed views
      setShowPersonalInfo(false);
      setShowSecurity(false);
      
      toast({
        title: "Feature",
        description: `${option} would be implemented in a real app`,
      });
    }
  };

  // If showing a detailed view
  if (showPersonalInfo) {
    return (
      <div className="flex-1 pb-20">
        <AppHeader 
          title="Personal Information" 
          showBackButton={true} 
          onBack={() => setShowPersonalInfo(false)}
          bgColor="bg-black"
          textColor="text-white"
        />
        <div className="p-4">
          <PersonalInformationTab />
        </div>
      </div>
    );
  }
  
  if (showSecurity) {
    return (
      <div className="flex-1 pb-20">
        <AppHeader 
          title="Security & Privacy" 
          showBackButton={true} 
          onBack={() => setShowSecurity(false)}
          bgColor="bg-black"
          textColor="text-white"
        />
        <div className="p-4">
          <SecurityTab />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 pb-20">
      {/* Profile header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <header className="bg-black text-white">
          <div className="px-4 pt-14 pb-8">
            <div className="flex items-center">
              <Avatar className="w-16 h-16 sm:w-20 sm:h-20 border-4 border-white shrink-0">
                <AvatarImage 
                  src={profile?.avatar || "https://randomuser.me/api/portraits/men/75.jpg"} 
                  alt="User Avatar" 
                />
                <AvatarFallback>VS</AvatarFallback>
              </Avatar>
              <div className="ml-4 flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold break-words">{profile?.name || "Vikram Singh"}</h1>
                <p className="text-gray-300 flex items-center break-all">
                  <i className="ri-at-line mr-1 text-xs"></i>
                  {profile?.upiId || "vikram@vididigi"}
                </p>
              </div>
              <button aria-label="Edit profile" className="bg-gray-100 p-2 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors shrink-0">
                <i className="ri-edit-line text-gray-600"></i>
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
              <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white border-none py-1.5 hover:from-yellow-500 hover:to-yellow-700">
                <i className="ri-verified-badge-fill mr-1"></i>
                VID Prime Member
              </Badge>
              
              <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200">
                <span className="text-amber-500 mr-1">★</span> 
                {profile?.rewardPoints || 2450} points
              </Badge>
              
              <Dialog>
                <DialogTrigger asChild>
                  <div className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-gray-100 px-3 py-1 text-xs font-semibold transition-colors hover:bg-gray-200 focus:outline-none text-gray-700 cursor-pointer">
                    <i className="ri-qr-code-line mr-1 text-amber-500"></i>
                    My QR Code
                  </div>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] text-center">
                  <DialogHeader>
                    <DialogTitle className="text-center text-xl font-bold">Your Personal QR Code</DialogTitle>
                  </DialogHeader>
                  <div className="py-4 flex flex-col items-center">
                    <div className="bg-white p-4 rounded-xl">
                      <svg 
                        width="200" 
                        height="200" 
                        viewBox="0 0 200 200" 
                        className="mx-auto max-w-full h-auto"
                      >
                        <rect width="200" height="200" fill="white" />
                        <g fill="black">
                          {/* QR Code pattern - simplified version */}
                          <rect x="20" y="20" width="40" height="40" />
                          <rect x="140" y="20" width="40" height="40" />
                          <rect x="20" y="140" width="40" height="40" />
                          <rect x="30" y="30" width="20" height="20" fill="white" />
                          <rect x="150" y="30" width="20" height="20" fill="white" />
                          <rect x="30" y="150" width="20" height="20" fill="white" />
                          
                          {/* Data pattern */}
                          <rect x="80" y="20" width="10" height="10" />
                          <rect x="100" y="20" width="10" height="10" />
                          <rect x="120" y="20" width="10" height="10" />
                          <rect x="20" y="80" width="10" height="10" />
                          <rect x="40" y="80" width="10" height="10" />
                          <rect x="60" y="80" width="10" height="10" />
                          <rect x="80" y="80" width="10" height="10" />
                          <rect x="100" y="80" width="10" height="10" />
                          <rect x="140" y="80" width="10" height="10" />
                          <rect x="170" y="80" width="10" height="10" />
                          <rect x="80" y="100" width="10" height="10" />
                          <rect x="100" y="100" width="10" height="10" />
                          <rect x="120" y="100" width="10" height="10" />
                          <rect x="140" y="100" width="10" height="10" />
                          <rect x="90" y="140" width="10" height="10" />
                          <rect x="110" y="140" width="10" height="10" />
                          <rect x="140" y="140" width="10" height="10" />
                          <rect x="160" y="140" width="10" height="10" />
                          <rect x="110" y="160" width="10" height="10" />
                          <rect x="130" y="160" width="10" height="10" />
                          <rect x="150" y="160" width="10" height="10" />
                          <rect x="170" y="160" width="10" height="10" />
                          
                          {/* Center logo */}
                          <circle cx="100" cy="100" r="15" fill="#F59E0B" />
                          <text x="100" y="105" fontSize="14" fontWeight="bold" textAnchor="middle" fill="white">VID</text>
                        </g>
                      </svg>
                    </div>
                    <p className="mt-4 text-sm text-gray-600">
                      Scan this QR code to send money directly to <strong>{profile?.upiId || "vikram@vididigi"}</strong>
                    </p>
                    <div className="mt-2 flex justify-center gap-2">
                      <Button size="sm" variant="outline" className="flex items-center gap-1 border-amber-200 text-amber-600 hover:bg-amber-50">
                        <i className="ri-download-line"></i> Save
                      </Button>
                      <Button size="sm" className="flex items-center gap-1 bg-sovereign-gold hover:bg-amber-500 text-midnight-onyx">
                        <i className="ri-share-line"></i> Share
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="profile" className="w-full">
        <div className="border-b">
          <TabsList className="w-full h-auto p-0 bg-transparent">
            <TabsTrigger 
              value="profile" 
              className="flex-1 py-3 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:shadow-none"
            >
              <i className="ri-user-3-line mr-1.5"></i>Profile
            </TabsTrigger>
            <TabsTrigger 
              value="wallet" 
              className="flex-1 py-3 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:shadow-none"
            >
              <i className="ri-wallet-3-line mr-1.5"></i>Wallet
            </TabsTrigger>
            <TabsTrigger 
              value="settings" 
              className="flex-1 py-3 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:shadow-none"
            >
              <i className="ri-settings-3-line mr-1.5"></i>Settings
            </TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="profile" className="p-4 space-y-4 mt-0">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <ProfileSection 
              title="Account Settings" 
              description="Manage your profile and account details"
            >
              <ProfileOption
                icon="ri-user-settings-line"
                iconColor="amber-500"
                label="Personal Information"
                description="Update your basic information and profile details"
                onClick={() => handleOptionClick("Personal Information")}
              />
              <ProfileOption
                icon="ri-bank-card-line"
                iconColor="amber-600"
                label="Linked Accounts"
                description="Connect your bank accounts and payment methods"
                badge="2 Connected"
                onClick={() => handleOptionClick("Linked Accounts")}
              />
              <ProfileOption
                icon="ri-shield-check-line"
                iconColor="amber-500"
                label="Security & Privacy"
                description="Protect your account and control your data"
                onClick={() => handleOptionClick("Security & Privacy")}
              />
            </ProfileSection>
            
            <ProfileSection 
              title="Payments" 
              description="Manage your payment preferences and rewards"
            >
              <ProfileOption
                icon="ri-bill-line"
                iconColor="amber-600"
                label="Automatic Payments"
                description="Set up recurring bills and subscriptions"
                onClick={() => handleOptionClick("Automatic Payments")}
              />
              <ProfileOption
                icon="ri-money-dollar-circle-line"
                iconColor="amber-500"
                label="VID Rewards"
                description="Check your rewards and redeem points"
                rightContent={
                  <div className="flex items-center">
                    <Badge className="bg-yellow-100 text-yellow-800 font-medium">
                      {profile?.rewardPoints || 2450} pts
                    </Badge>
                    <i className="ri-arrow-right-s-line text-gray-400 ml-1"></i>
                  </div>
                }
                onClick={() => handleOptionClick("VID Rewards")}
              />
              <ProfileOption
                icon="ri-history-line"
                iconColor="amber-600"
                label="Transaction History"
                description="View your past transactions and payments"
                onClick={() => navigate("/transactions")}
              />
            </ProfileSection>
          </motion.div>
        </TabsContent>
        
        <TabsContent value="wallet" className="p-4 mt-0">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 mx-auto bg-amber-50 rounded-full flex items-center justify-center mb-4">
              <i className="ri-wallet-3-line text-3xl text-amber-500"></i>
            </div>
            <h3 className="text-lg font-medium mb-2">Wallet Details</h3>
            <p className="text-gray-500 max-w-xs mx-auto mb-4">
              View your wallet balance, manage payment methods, and track your transactions
            </p>
            <Button 
              onClick={() => navigate("/transactions")}
              className="bg-sovereign-gold hover:bg-amber-500 text-midnight-onyx"
            >
              View Transactions
            </Button>
          </motion.div>
        </TabsContent>
        
        <TabsContent value="settings" className="p-4 mt-0 space-y-4">

          <ProfileSection title="Other">
            <ProfileOption
              icon="ri-customer-service-2-line"
              iconColor="amber-500"
              label="Help & Support"
              description="Get assistance with your account and transactions"
              onClick={() => handleOptionClick("Help & Support")}
            />
            <ProfileOption
              icon="ri-information-line"
              iconColor="amber-600"
              label="About VID"
              description="Learn more about our services and company"
              onClick={() => handleOptionClick("About VID")}
            />
            <ProfileOption
              icon="ri-logout-box-line"
              iconColor="red"
              label="Logout"
              description="Sign out from your account"
              isLogout={true}
              onClick={handleLogout}
            />
          </ProfileSection>
          
          <div className="text-center mt-8 text-gray-500 text-sm">
            <p>VID Digital Wallet</p>
            <p>Version 1.2.0</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
