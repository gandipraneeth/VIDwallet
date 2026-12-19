import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/components/AppHeader";
import { useAppContext } from "@/context/AppContext";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";

// Filter button component
const FilterButton = ({ 
  label, 
  active, 
  icon, 
  onClick 
}: { 
  label: string; 
  active?: boolean; 
  icon?: string; 
  onClick: () => void 
}) => (
  <motion.button 
    onClick={onClick}
    whileTap={{ scale: 0.97 }}
    className={`flex items-center gap-1.5 ${
      active 
        ? "bg-black text-white" 
        : "bg-gray-100 hover:bg-gray-200 text-gray-800"
    } px-3 py-2 min-h-11 rounded-full text-sm whitespace-nowrap transition-colors duration-200 shrink-0`}
  >
    {icon && <i className={icon}></i>}
    <span>{label}</span>
  </motion.button>
);

// Merchant card component
const MerchantCard = ({ merchant, index }: { merchant: any; index: number }) => {
  const { navigate } = useAppContext();
  const isMobile = useIsMobile();
  
  const handleMerchantClick = () => {
    navigate(`/merchant/${merchant.id}`);
  };
  
  const handlePayNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/merchant/${merchant.id}/pay`);
  };
  
  const handleViewLocation = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/merchant/${merchant.id}/location`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      onClick={handleMerchantClick}
      className="cursor-pointer"
    >
      <Card className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow duration-300">
        <div className="h-44 sm:h-48 relative overflow-hidden">
          <img 
            src={merchant.image} 
            alt={merchant.name} 
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" 
          />
          {merchant.offer && (
            <Badge className="absolute top-3 right-3 bg-white hover:bg-white text-green-600">
              <i className="ri-percent-line mr-1 text-xs"></i> {merchant.offer}
            </Badge>
          )}
          {merchant.isOpen ? (
            <Badge className="absolute top-3 left-3 bg-green-500 hover:bg-green-600 text-white">
              Open Now
            </Badge>
          ) : (
            <Badge className="absolute top-3 left-3 bg-red-500 hover:bg-red-600 text-white">
              Closed
            </Badge>
          )}
        </div>
        
        <CardContent className="p-4">
          <div className="flex justify-between items-start gap-2 mb-2">
            <div className="min-w-0">
              <h3 className="font-bold text-lg tracking-tight truncate">{merchant.name}</h3>
              <p className="text-sm text-gray-500 flex items-center gap-1">
                {merchant.category} 
                <span className="inline-block w-1 h-1 rounded-full bg-gray-300 mx-1"></span> 
                {merchant.distance}
              </p>
            </div>
            <div className="flex items-center shrink-0 bg-green-50 px-2 py-1 rounded-lg text-sm text-green-700 font-medium">
              <i className="ri-star-fill mr-1 text-yellow-500"></i>
              {merchant.rating}
            </div>
          </div>
          
          <p className="text-sm text-gray-600 line-clamp-2">
            {merchant.description}
          </p>
          
          <div className="mt-4 flex gap-2">
            <Button 
              onClick={handlePayNow}
              className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-lg flex-1 font-medium text-sm"
            >
              <i className="ri-bank-card-line mr-1.5"></i> Pay Now
            </Button>
            <Button 
              variant="outline"
              onClick={handleViewLocation}
              className="border border-gray-300 hover:bg-gray-100 px-3 py-2 min-h-11 min-w-11 rounded-lg shrink-0" aria-label="View location"
            >
              <i className="ri-map-pin-line text-gray-600"></i>
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

interface Merchant {
  id: number;
  name: string;
  category: string;
  description: string;
  image: string;
  upiId: string;
  rating: number;
  distance: string;
  offer: string | null;
  isOpen: boolean;
}

// Merchant detail page
function MerchantDetailPage({ merchantId }: { merchantId: string }) {
  const { navigate } = useAppContext();
  
  // Fetch merchant details
  const { data: merchant, isLoading } = useQuery<Merchant>({
    queryKey: [`/api/merchants/${merchantId}`],
    staleTime: 60000,
  });
  
  if (isLoading) {
    return (
      <div className="p-4">
        <Skeleton className="h-48 w-full rounded-xl mb-4" />
        <Skeleton className="h-8 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-4" />
        <Skeleton className="h-20 w-full mb-4" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-10 w-1/4" />
        </div>
      </div>
    );
  }
  
  if (!merchant) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <i className="ri-error-warning-line text-4xl text-gray-400 mb-2"></i>
        <h2 className="text-xl font-bold mb-1">Merchant Not Found</h2>
        <p className="text-gray-500 mb-4 text-center">The merchant you're looking for doesn't exist or was removed.</p>
        <Button onClick={() => navigate('/merchants')}>
          <i className="ri-arrow-left-line mr-1"></i> Back to Merchants
        </Button>
      </div>
    );
  }
  
  return (
    <div className="flex-1 pb-20">
      <AppHeader 
        title="Merchant Details" 
        showBackButton={true} 
        onBack={() => navigate('/merchants')}
        bgColor="bg-black"
      />
      
      <div className="relative">
        <div className="h-52 sm:h-60 overflow-hidden">
          <img 
            src={merchant.image} 
            alt={merchant.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
        </div>
        
        <div className="absolute bottom-4 left-4 text-white">
          <h1 className="text-2xl font-bold">{merchant.name}</h1>
          <div className="flex items-center gap-2 text-sm mt-1">
            <span className="flex items-center">
              <i className="ri-star-fill mr-1 text-yellow-400"></i>
              {merchant.rating}
            </span>
            <span className="w-1 h-1 bg-white/60 rounded-full"></span>
            <span>{merchant.category}</span>
            <span className="w-1 h-1 bg-white/60 rounded-full"></span>
            <span>{merchant.distance}</span>
          </div>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex flex-wrap gap-2 mb-6">
          <Button className="bg-black text-white flex-1">
            <i className="ri-bank-card-line mr-1.5"></i> Pay Now
          </Button>
          <Button variant="outline" className="flex items-center gap-1">
            <i className="ri-share-line"></i> Share
          </Button>
        </div>
        
        <Card className="mb-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">{merchant.description}</p>
          </CardContent>
        </Card>
        
        <Card className="mb-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Location</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-100 rounded-lg h-40 flex items-center justify-center mb-2">
              <i className="ri-map-pin-line text-4xl text-gray-400"></i>
            </div>
            <p className="text-gray-600">123 Main Street, New York, NY 10001</p>
          </CardContent>
        </Card>
        
        {merchant.offer && (
          <Card className="border-green-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <i className="ri-coupon-line text-green-600"></i> 
                Special Offer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-green-600 font-medium">{merchant.offer}</p>
              <p className="text-gray-600 text-sm mt-1">Valid until Dec 31, 2025</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function Merchants() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const { navigate } = useAppContext();

  // Check if we're on a merchant detail page
  const path = typeof window !== 'undefined' ? window.location.pathname : '';
  const merchantIdMatch = path.match(/\/merchant\/([^\/]+)/);
  
  if (merchantIdMatch) {
    return <MerchantDetailPage merchantId={merchantIdMatch[1]} />;
  }

  // Fetch merchants with loading state
  const { data: merchants = [], isLoading } = useQuery<Merchant[]>({
    queryKey: ["/api/merchants", activeFilter],
    staleTime: 60000,
  });

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
  };

  // Available filters
  const filters = [
    { id: "all", label: "All Filters", icon: "ri-filter-3-line" },
    { id: "rating", label: "Rating 4+", icon: "ri-star-line" },
    { id: "open", label: "Open Now", icon: "ri-time-line" },
    { id: "offers", label: "Offers", icon: "ri-coupon-line" },
    { id: "distance", label: "Distance", icon: "ri-road-map-line" },
  ];

  return (
    <div className="flex-1 pb-20">
      {/* Header with search */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <header className="bg-black text-white p-4 pt-14 pb-6">
          <h1 className="text-2xl font-bold mb-4">Discover Merchants</h1>
          <div className="relative">
            <Input 
              type="text" 
              placeholder="Search by name or category..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-2.5 px-4 pr-12 rounded-xl bg-white/10 text-white border-transparent placeholder:text-white/60 focus:bg-white/20 focus-visible:ring-white/30"
            />
            <button aria-label="Search merchants" className="absolute right-1 top-1/2 -translate-y-1/2 min-w-11 min-h-11 inline-flex items-center justify-center p-1.5 rounded-full hover:bg-white/10 transition-colors">
              <i className="ri-search-line text-white/80"></i>
            </button>
          </div>
        </header>
      </motion.div>

      {/* Filters */}
      <motion.div 
        className="border-b border-gray-200 p-3 flex items-center gap-3 overflow-x-auto scrollbar-hide"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        {filters.map(filter => (
          <FilterButton
            key={filter.id}
            label={filter.label}
            icon={filter.icon}
            active={activeFilter === filter.id}
            onClick={() => handleFilterChange(filter.id)}
          />
        ))}
      </motion.div>

      {/* Merchant list */}
      <div className="p-4 grid gap-4 md:grid-cols-2">
        {isLoading ? (
          // Loading skeleton
          Array(3).fill(0).map((_, index) => (
            <div key={index} className="mb-4">
              <Skeleton className="h-48 w-full rounded-xl mb-3" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-9 w-3/4" />
                  <Skeleton className="h-9 w-1/4" />
                </div>
              </div>
            </div>
          ))
        ) : merchants && merchants.length > 0 ? (
          (merchants as any[]).map((merchant, index) => (
            <MerchantCard key={merchant.id} merchant={merchant} index={index} />
          ))
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 text-gray-500 md:col-span-2"
          >
            <i className="ri-store-2-line text-5xl mb-3 text-gray-300"></i>
            <h3 className="font-medium text-lg text-gray-600 mb-1">No merchants found</h3>
            <p>Try adjusting your filters or search</p>
            {activeFilter !== 'all' && (
              <Button 
                variant="outline" 
                onClick={() => setActiveFilter('all')}
                className="mt-4"
              >
                Clear Filters
              </Button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
