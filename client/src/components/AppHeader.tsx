import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import NotificationCenter from "./NotificationCenter";

type AppHeaderProps = {
  title?: string;
  showBackButton?: boolean;
  showCitySelector?: boolean;
  onBack?: () => void;
  bgColor?: string;
  textColor?: string;
};

export default function AppHeader({
  title,
  showBackButton = false,
  showCitySelector = false,
  onBack,
  bgColor = "bg-white",
  textColor = "text-gray-900",
}: AppHeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  const [, setLocation] = useLocation();
  
  // Update the time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);
  
  const formattedTime = currentTime.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });

  return (
    <header className={`${bgColor} ${textColor}`}>
      {showBackButton ? (
        <div className="p-4 flex items-center">
          <button 
            className={`mr-3 p-2 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full transition-colors focus:outline-none focus:ring-2 ${bgColor === "bg-black" ? "hover:bg-gray-800 focus:ring-gray-600" : "hover:bg-gray-100 focus:ring-gray-200"}`} 
            onClick={onBack}
            aria-label="Go back"
          >
            <i className="ri-arrow-left-line text-xl"></i>
          </button>
          <h1 className="text-lg font-bold tracking-tight min-w-0 truncate">{title}</h1>
        </div>
      ) : showCitySelector ? (
        <div className="px-4 pt-14 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <DropdownMenu>
                <DropdownMenuTrigger className={`flex items-center space-x-1.5 min-h-11 py-2 px-3 rounded-full ${bgColor === "bg-black" ? "bg-gray-800 hover:bg-gray-700" : "bg-gray-100 hover:bg-gray-200"} transition-colors`}>
                  <i className={`ri-map-pin-line text-sm ${bgColor === "bg-black" ? "text-gray-300" : "text-gray-700"}`}></i>
                  <span className={`text-sm font-medium ${bgColor === "bg-black" ? "text-gray-200" : "text-gray-800"}`}>New York, NY</span>
                  <i className={`ri-arrow-down-s-line text-sm ${bgColor === "bg-black" ? "text-gray-400" : "text-gray-500"}`}></i>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-52">
                  <DropdownMenuItem className="flex items-center gap-2">
                    <i className="ri-map-pin-line"></i>
                    <span>New York, NY</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="flex items-center gap-2">
                    <i className="ri-map-pin-line"></i>
                    <span>San Francisco, CA</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="flex items-center gap-2">
                    <i className="ri-map-pin-line"></i>
                    <span>Chicago, IL</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="flex items-center gap-2">
                    <i className="ri-add-line"></i>
                    <span>Add New Location</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className={`text-sm ${bgColor === "bg-black" ? "text-gray-300" : "text-gray-500"}`}>{formattedTime}</div>
              
              <div className="relative">
                <NotificationCenter />
              </div>
              
              <div className="cursor-pointer" onClick={() => setLocation("/profile")}>
                <Avatar className="h-11 w-11 border-2 border-gray-200 hover:border-sovereign-gold transition-colors">
                  <AvatarImage src="https://randomuser.me/api/portraits/men/75.jpg" alt="John Doe" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4">
          <h1 className="text-lg font-bold tracking-tight">{title}</h1>
        </div>
      )}
    </header>
  );
}
