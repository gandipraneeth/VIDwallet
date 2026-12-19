import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import SimpleNavigation from "@/components/SimpleNavigation";
import TransferMoneyModal from "@/components/TransferMoneyModal";
import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense, useEffect, useState, useRef } from "react";
import { 
  HomeScreenSkeleton, 
  MerchantsScreenSkeleton, 
  ProfileScreenSkeleton,
  TransactionsScreenSkeleton,
  EnhancedFeaturesScreenSkeleton
} from "@/components/ui/LoadingSkeletons";

// Regular imports for smaller components
import NotFound from "@/pages/not-found";
import Login from "@/pages/Auth/Login";
import Register from "@/pages/Auth/Register";
import { useAppContext } from "@/context/AppContext";
import { TransactionProvider } from "@/context/TransactionContext";


// Lazy load components with custom loading fallbacks
const Home = lazy(() => import("@/pages/Home"));
const Transfer = lazy(() => import("@/pages/Transfer"));
const Merchants = lazy(() => import("@/pages/Merchants"));
const Transactions = lazy(() => import("@/pages/Transactions"));
const ScanQR = lazy(() => import("@/pages/ScanQR"));
const Profile = lazy(() => import("@/pages/Profile"));
const EnhancedFeatures = lazy(() => import("@/pages/EnhancedFeatures"));
const RoundUpSavings = lazy(() => import("@/pages/RoundUpSavings"));

// Map paths to their respective skeleton loaders
const skeletonMap = {
  "/": <HomeScreenSkeleton />,
  "/merchants": <MerchantsScreenSkeleton />,
  "/transactions": <TransactionsScreenSkeleton />,
  "/profile": <ProfileScreenSkeleton />,
  "/features": <EnhancedFeaturesScreenSkeleton />
};

// Default loading spinner for routes without specific skeletons
function LoadingSpinner() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
    </div>
  );
}

// Preload component to eagerly load important components
function PreloadComponents() {
  useEffect(() => {
    // Preload critical components immediately
    const preloadComponents = () => {
      // Preload Home page immediately
      import("@/pages/Home");
      
      // Preload the main tab components after a short delay
      setTimeout(() => {
        import("@/pages/Merchants");
        import("@/pages/Profile");
      }, 1000);
      
      // Preload remaining components after user is settled
      setTimeout(() => {
        import("@/pages/Transactions");
        import("@/pages/EnhancedFeatures");
      }, 3000);
    };
    
    preloadComponents();
  }, []);
  
  return null;
}

function Router() {
  const [location] = useLocation();
  const [isInitialRender, setIsInitialRender] = useState(true);
  const prevLocation = useRef(location);
  
  // Set initial render to false after animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialRender(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);
  
  // Ultra-fast page transition variants
  const pageVariants = {
    initial: { opacity: 0.8 },
    in: { opacity: 1 },
    out: { opacity: 0.8 },
  };
  
  // Cache previous location to detect tab changes vs other navigation
  useEffect(() => {
    prevLocation.current = location;
  }, [location]);
  
  // Determine if we're in auth pages
  const isAuthPage = location.startsWith("/auth");
  
  // Get the appropriate skeleton loader based on the current path
  const getSkeletonLoader = (path: string) => {
    return (path in skeletonMap ? skeletonMap[path as keyof typeof skeletonMap] : <LoadingSpinner />);
  };
  
  return (
    <>
      {/* Preload component to trigger eager loading */}
      <PreloadComponents />
      
      <AnimatePresence mode="wait">
        <motion.div
          key={location}
          initial="initial"
          animate="in"
          exit="out"
          variants={pageVariants}
          transition={{ type: "tween", ease: "easeOut", duration: 0.1 }}
          className="flex-1 flex flex-col animate-fast-transition page-transition-wrapper"
        >
          <Suspense fallback={getSkeletonLoader(location)}>
            <Switch location={location}>
              {/* Auth routes */}
              <Route path="/auth/login" component={Login} />
              <Route path="/auth/register" component={Register} />
              
              {/* Redirect to login if not logged in */}
              {isInitialRender ? (
                <Route path="/" component={Login} />
              ) : (
                <Route path="/" component={Home} />
              )}
              
              {/* App routes */}
              <Route path="/transfer" component={Transfer} />
              <Route path="/merchants" component={Merchants} />
              <Route path="/merchant/:id" component={Merchants} />
              <Route path="/merchant/:id/pay" component={Merchants} />
              <Route path="/merchant/:id/location" component={Merchants} />
              <Route path="/transactions" component={Transactions} />
              <Route path="/scan" component={ScanQR} />
              <Route path="/profile" component={Profile} />
              <Route path="/features" component={EnhancedFeatures} />
              <Route path="/roundup-savings" component={RoundUpSavings} />
              <Route component={NotFound} />
            </Switch>
          </Suspense>
        </motion.div>
      </AnimatePresence>
      
      {/* Only show navigation for non-auth pages */}
      {!isAuthPage && <SimpleNavigation />}
    </>
  );
}

function App() {
  const { isTransferModalOpen } = useAppContext();

  return (
    <QueryClientProvider client={queryClient}>
      <TransactionProvider>
        <div className="w-full max-w-md md:max-w-2xl lg:max-w-4xl xl:max-w-5xl mx-auto bg-background min-h-screen min-h-dvh flex flex-col relative overflow-x-clip">
          <Router />
          {isTransferModalOpen && <TransferMoneyModal />}
        </div>
        <Toaster />
      </TransactionProvider>
    </QueryClientProvider>
  );
}

export default App;
