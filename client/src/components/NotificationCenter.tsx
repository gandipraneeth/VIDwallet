import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HapticButton } from "./HapticButton";

export type NotificationType = "transaction" | "security" | "offer" | "system";

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  type: NotificationType;
  isRead: boolean;
  actionUrl?: string;
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffDay > 0) {
    return diffDay === 1 ? "Yesterday" : `${diffDay} days ago`;
  } else if (diffHour > 0) {
    return `${diffHour}h ago`;
  } else if (diffMin > 0) {
    return `${diffMin}m ago`;
  } else {
    return "Just now";
  }
}

function getNotificationIcon(type: NotificationType): string {
  switch (type) {
    case "transaction":
      return "ri-exchange-dollar-line";
    case "security":
      return "ri-shield-check-line";
    case "offer":
      return "ri-gift-line";
    case "system":
      return "ri-information-line";
    default:
      return "ri-notification-3-line";
  }
}

function getNotificationColor(type: NotificationType): string {
  switch (type) {
    case "transaction":
      return "bg-blue-500";
    case "security":
      return "bg-green-500";
    case "offer":
      return "bg-purple-500";
    case "system":
      return "bg-gray-500";
    default:
      return "bg-primary-500";
  }
}

function NotificationItem({ notification, onRead }: { 
  notification: Notification; 
  onRead: (id: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-3 border-b border-gray-100 ${notification.isRead ? 'bg-white' : 'bg-blue-50'}`}
    >
      <div className="flex items-start">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getNotificationColor(notification.type)} text-white flex-shrink-0`}>
          <i className={getNotificationIcon(notification.type)}></i>
        </div>
        
        <div className="ml-3 flex-1">
          <div className="flex justify-between">
            <h4 className={`font-medium text-sm ${notification.isRead ? 'text-gray-800' : 'text-black'}`}>
              {notification.title}
            </h4>
            <span className="text-xs text-gray-500">
              {formatRelativeTime(notification.timestamp)}
            </span>
          </div>
          
          <p className="text-sm text-gray-600 mt-1">
            {notification.message}
          </p>
          
          {notification.actionUrl && (
            <a 
              href={notification.actionUrl} 
              className="inline-block mt-2 text-xs font-medium text-primary-500 hover:text-primary-600"
            >
              View Details
            </a>
          )}
        </div>
      </div>
      
      {!notification.isRead && (
        <div className="mt-2 text-right">
          <HapticButton
            onClick={() => onRead(notification.id)}
            className="text-xs text-gray-500 hover:text-gray-700 bg-transparent"
            intensity="light"
          >
            Mark as read
          </HapticButton>
        </div>
      )}
    </motion.div>
  );
}

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "Payment Received",
      message: "You received $50.00 from John Smith.",
      timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
      type: "transaction",
      isRead: false,
      actionUrl: "/transactions",
    },
    {
      id: "2",
      title: "Security Alert",
      message: "New login detected from Chicago, IL.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      type: "security",
      isRead: true,
    },
    {
      id: "3",
      title: "Weekly Reward",
      message: "You've earned 100 points this week!",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
      type: "offer",
      isRead: true,
      actionUrl: "/rewards",
    },
    {
      id: "4",
      title: "App Update",
      message: "VID Wallet has been updated with new features.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
      type: "system",
      isRead: true,
    },
  ]);
  
  const unreadCount = notifications.filter(n => !n.isRead).length;
  
  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, isRead: true } : notification
      )
    );
  };
  
  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, isRead: true }))
    );
  };
  
  return (
    <div className="relative">
      <HapticButton
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 relative"
        intensity="light"
      >
        <i className="ri-notification-3-line text-xl"></i>
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </HapticButton>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg overflow-hidden z-50 border border-gray-200"
          >
            <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-semibold text-gray-800">Notifications</h3>
              {unreadCount > 0 && (
                <HapticButton 
                  onClick={markAllAsRead}
                  className="text-xs text-primary-600 hover:text-primary-700"
                  intensity="light"
                >
                  Mark all as read
                </HapticButton>
              )}
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map(notification => (
                  <NotificationItem 
                    key={notification.id} 
                    notification={notification}
                    onRead={markAsRead}
                  />
                ))
              ) : (
                <div className="p-6 text-center text-gray-500">
                  <i className="ri-inbox-line text-4xl opacity-30 mb-2"></i>
                  <p>No notifications yet</p>
                </div>
              )}
            </div>
            
            <div className="p-3 border-t border-gray-100 bg-gray-50 text-center">
              <a href="/notifications" className="text-sm text-primary-600 hover:text-primary-700">
                View all notifications
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}