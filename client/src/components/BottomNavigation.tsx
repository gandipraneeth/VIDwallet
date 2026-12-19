import { useLocation } from "wouter";
import { useAppContext } from "@/context/AppContext";

export default function BottomNavigation() {
  const [location] = useLocation();
  const { navigate } = useAppContext();

  // Check if we're in a merchant detail path
  const isMerchantDetail = location.startsWith("/merchant/");
  // Check if we're in enhanced features
  const isEnhancedFeatures = location === "/features";

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 pb-safe z-10">
      <div className="w-full max-w-md md:max-w-2xl lg:max-w-4xl xl:max-w-5xl mx-auto px-4 flex justify-between">
        <button
          onClick={() => navigate("/")}
          className={`flex flex-col items-center ${
            location === "/" ? "text-black" : "text-gray-500"
          }`}
        >
          <i className="ri-home-5-line text-xl"></i>
          <span className="text-xs mt-1">Home</span>
        </button>

        <button
          onClick={() => navigate("/merchants")}
          className={`flex flex-col items-center ${
            location === "/merchants" || isMerchantDetail ? "text-black" : "text-gray-500"
          }`}
        >
          <i className="ri-store-2-line text-xl"></i>
          <span className="text-xs mt-1">Merchants</span>
        </button>

        <button
          onClick={() => navigate("/scan")}
          className="flex flex-col items-center"
        >
          <div className="bg-sovereign-gold w-12 h-12 flex items-center justify-center rounded-full text-midnight-onyx -mt-5 shadow-md">
            <i className="ri-qr-scan-line text-xl"></i>
          </div>
          <span className={`text-xs mt-1 ${location === "/scan" ? "text-black" : "text-gray-500"}`}>
            Scan
          </span>
        </button>

        <button
          onClick={() => navigate("/features")}
          className={`flex flex-col items-center ${
            location === "/features" ? "text-black" : "text-gray-500"
          }`}
        >
          <i className="ri-apps-2-line text-xl"></i>
          <span className="text-xs mt-1">Features</span>
        </button>

        <button
          onClick={() => navigate("/profile")}
          className={`flex flex-col items-center ${
            location === "/profile" ? "text-black" : "text-gray-500"
          }`}
        >
          <i className="ri-user-3-line text-xl"></i>
          <span className="text-xs mt-1">Profile</span>
        </button>
      </div>
    </nav>
  );
}
