import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Reward {
  day: number;
  reward: string;
  rewardAmount: number;
  isClaimed: boolean;
  isToday: boolean;
}

export default function DailyRewards() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // States for rewards display
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [todaysClaim, setTodaysClaim] = useState<Reward | null>(null);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [lastClaimedDay, setLastClaimedDay] = useState(-1);
  const [transactionCount, setTransactionCount] = useState(0);
  const [isEligibleForReward, setIsEligibleForReward] = useState(false);
  
  // Dialog states
  const [showRewardDialog, setShowRewardDialog] = useState(false);
  const [showCalendarDialog, setShowCalendarDialog] = useState(false);
  
  // Calendar and rewards data
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [calendarRewards, setCalendarRewards] = useState<Map<string, {amount: number, eligible: boolean, claimed: boolean}>>(new Map());

  // Custom celebration animation
  const [showCelebration, setShowCelebration] = useState(false);
  
  // Reward reveal state
  const [showRewardCard, setShowRewardCard] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [rewardAmount, setRewardAmount] = useState<number | null>(null);
  
  // Handle claim reward
  const claimReward = useMutation({
    mutationFn: async (day: number) => {
      // In a real app, this would call an API
      console.log(`Claiming reward for day ${day}`);
      
      // Simulate API call success
      return { success: true, day, amount: rewards[day].rewardAmount };
    },
    onSuccess: (data) => {
      // Save reward amount
      setRewardAmount(data.amount);
      
      // Show reward card with hidden amount
      setShowRewardCard(true);
      setIsRevealed(false);
      
      // Close reward dialog
      setShowRewardDialog(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to claim reward. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Handle revealing the reward
  const handleRevealReward = () => {
    if (isRevealed) return;
    
    // Reveal the reward
    setIsRevealed(true);
    
    if (!rewardAmount) return;
    
    // Update local state
    const newStreak = currentStreak + 1;
    setCurrentStreak(newStreak);
    setLastClaimedDay(todaysClaim?.day || 0);
    
    // Save to localStorage to persist across sessions
    localStorage.setItem("rewardStreak", newStreak.toString());
    localStorage.setItem("lastClaimedDay", (todaysClaim?.day || 0).toString());
    localStorage.setItem("dismissedRewardToday", "true");
    
    // Trigger the celebration animation
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);
    
    toast({
      title: "Reward Claimed!",
      description: `You've earned $${rewardAmount.toFixed(2)}!`,
    });
    
    // Close dialog after slight delay
    setTimeout(() => {
      setShowRewardCard(false);
    }, 2500);
    
    // Refetch data
    queryClient.invalidateQueries({ queryKey: ["/api/daily-rewards"] });
  };

  // Handle dialog dismiss without claiming
  const handleDismiss = () => {
    localStorage.setItem("dismissedRewardToday", "true");
    setShowRewardDialog(false);
  };

  // Get the day name
  const getDayName = (day: number): string => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[day];
  };
  
  // Generate monthly reward data
  useEffect(() => {
    // Create reward data for the month
    const newCalendarRewards = new Map<string, {amount: number, eligible: boolean, claimed: boolean}>();
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Generate data for each day of the month
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dateStr = date.toISOString().split('T')[0];
      
      // Generate pseudo-random reward amount based on date
      const seed = day + currentMonth;
      const amount = parseFloat((0.25 + (seed % 20) / 4).toFixed(2));
      
      // Days in the past are eligible and some are claimed
      const isPast = date < now && date.getDate() !== now.getDate();
      const isToday = date.getDate() === now.getDate() && 
                     date.getMonth() === now.getMonth() && 
                     date.getFullYear() === now.getFullYear();
      
      // For demo purposes, make past days claimed with 70% probability
      const isClaimed = isPast && Math.random() > 0.3;
      
      // Today is eligible if transaction count >= 2
      const eligible = isPast || (isToday && transactionCount >= 2);
      
      newCalendarRewards.set(dateStr, {
        amount,
        eligible,
        claimed: isClaimed
      });
    }
    
    setCalendarRewards(newCalendarRewards);
  }, [transactionCount]);

  // Load initial rewards data
  useEffect(() => {
    // Initialize transaction count from localStorage
    const storedTxCount = localStorage.getItem("dailyTxCount");
    if (storedTxCount) {
      const parsedCount = parseInt(storedTxCount, 10);
      setTransactionCount(parsedCount);
      setIsEligibleForReward(parsedCount >= 2);
    }
    
    // Load streak from localStorage
    const storedStreak = localStorage.getItem("rewardStreak");
    if (storedStreak) {
      setCurrentStreak(parseInt(storedStreak, 10));
    }
    
    // Load last claimed day
    const storedLastClaimedDay = localStorage.getItem("lastClaimedDay");
    if (storedLastClaimedDay) {
      setLastClaimedDay(parseInt(storedLastClaimedDay, 10));
    }
    
    // Create rewards data
    const date = new Date();
    const today = date.getDay();
    
    const rewardData: Reward[] = Array.from({ length: 7 }, (_, i) => {
      // Adjust day number to the correct current week day
      const dayNumber = (today + i) % 7;
      
      // Generate a reward amount (random but stable for the day)
      const seed = dayNumber + date.getMonth() + date.getDate();
      const amount = parseFloat((0.50 + (seed % 10) / 5).toFixed(2));
      
      return {
        day: dayNumber,
        reward: `Daily Reward: $${amount.toFixed(2)}`,
        rewardAmount: amount,
        isClaimed: dayNumber === today ? (lastClaimedDay === today) : false,
        isToday: dayNumber === today
      };
    });
    
    setRewards(rewardData);
    
    // Set today's claim
    const todaysReward = rewardData.find(r => r.day === today);
    if (todaysReward) {
      setTodaysClaim(todaysReward);
      
      // Show reward dialog automatically on load if eligible and not dismissed today
      const dismissed = localStorage.getItem("dismissedRewardToday");
      if (transactionCount >= 2 && !dismissed && !todaysReward.isClaimed) {
        setShowRewardDialog(true);
      }
    }
  }, [lastClaimedDay, transactionCount]);

  return (
    <>
      {/* Celebration animation overlay */}
      {showCelebration && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="relative w-full h-full">
            {/* Top sparkles */}
            {Array.from({ length: 15 }).map((_, i) => (
              <motion.div
                key={`top-${i}`}
                initial={{ y: -20, x: Math.random() * window.innerWidth, opacity: 0, scale: 0 }}
                animate={{ 
                  y: window.innerHeight * Math.random(), 
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                  rotate: [0, 180, 360],
                }}
                transition={{ 
                  duration: 2 + Math.random() * 2,
                  delay: Math.random() * 0.5,
                  ease: "easeOut"
                }}
                className="absolute w-3 h-3 bg-yellow-400 rounded-full"
                style={{ left: `${Math.random() * 100}%` }}
              />
            ))}
            
            {/* Center burst */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: [0, 5, 0],
                opacity: [0, 0.8, 0] 
              }}
              transition={{ duration: 1.5 }}
              className="absolute top-1/2 left-1/2 w-10 h-10 -ml-5 -mt-5 bg-yellow-500 rounded-full"
            />
          </div>
        </div>
      )}
      
      <Card className="p-5 border border-gray-200 shadow-md bg-gradient-to-br from-white to-amber-50/30">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-bold">Daily Rewards</h3>
            <p className="text-sm text-gray-500">
              Current streak: {currentStreak} days • 
              <span className="ml-1 text-blue-500">{transactionCount}/2 transactions today</span>
            </p>
            <div className="flex items-center mt-1 space-x-2">
              <p className="text-xs text-gray-400">Tap on any day to view details</p>
              <button 
                onClick={() => setShowCalendarDialog(true)} 
                className="text-xs text-blue-500 hover:text-blue-700 hover:underline"
              >
                View full calendar
              </button>
            </div>
          </div>
          {todaysClaim && !todaysClaim.isClaimed && isEligibleForReward && (
            <Button 
              variant="default" 
              onClick={() => setShowRewardDialog(true)}
              className="relative bg-sovereign-gold hover:bg-amber-500 text-midnight-onyx"
            >
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              Claim Reward
            </Button>
          )}
          {todaysClaim && !todaysClaim.isClaimed && !isEligibleForReward && (
            <div className="text-sm text-orange-500 font-medium">
              Make {2 - transactionCount} more transactions
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-7 gap-1.5 sm:gap-3 mt-2">
          {rewards.map((reward) => (
            <div 
              key={reward.day}
              onClick={() => setShowCalendarDialog(true)}
              className={`relative flex flex-col items-center p-2.5 rounded-lg border-2 cursor-pointer active:scale-95 transition-all duration-150 shadow-sm hover:shadow-md hover:-translate-y-0.5
                ${
                  reward.isToday 
                    ? isEligibleForReward
                      ? 'border-sovereign-gold bg-amber-50/50 hover:bg-amber-50 transition-colors' 
                      : 'border-orange-300 bg-orange-50/50 hover:bg-orange-50 transition-colors'
                    : reward.isClaimed 
                      ? 'border-green-300 bg-green-50/50' 
                      : 'border-gray-200 bg-gray-50/50 hover:bg-gray-50 cursor-pointer transition-colors'
                }`}
            >
              <span className="text-xs font-semibold mb-1 text-gray-800">{getDayName(reward.day).substring(0, 3)}</span>
              
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold shadow-sm ${
                  reward.isClaimed 
                    ? 'bg-gradient-to-br from-green-100 to-green-200 text-green-700 border border-green-300' 
                    : reward.isToday 
                      ? isEligibleForReward
                        ? 'bg-gradient-to-br from-sovereign-gold/20 to-amber-100 text-sovereign-gold border border-sovereign-gold/30' 
                        : 'bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 border border-orange-200'
                      : 'bg-gradient-to-br from-gray-100 to-gray-200 text-gray-700 border border-gray-200'
                }`}
              >
                {reward.isClaimed ? (
                  <i className="ri-check-line"></i>
                ) : (
                  <span>${reward.rewardAmount.toFixed(2)}</span>
                )}
              </div>
              
              {reward.isToday && !reward.isClaimed && isEligibleForReward && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
              )}
              
              {reward.isToday && !reward.isClaimed && !isEligibleForReward && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full"></span>
              )}
            </div>
          ))}
        </div>
      </Card>
      
      {/* Reward claim dialog */}
      <Dialog open={showRewardDialog} onOpenChange={setShowRewardDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">
              {isEligibleForReward ? "Daily Reward!" : "Almost There!"}
            </DialogTitle>
            <DialogDescription className="text-center">
              {isEligibleForReward 
                ? "You've earned a reward after completing 2 transactions today!" 
                : `Complete ${2 - transactionCount} more transactions to claim your reward`
              }
            </DialogDescription>
          </DialogHeader>
          
          {todaysClaim && (
            <div className="flex flex-col items-center py-4">
              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 260, 
                  damping: 20,
                  duration: 0.6
                }}
                className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 shadow-md ${
                  isEligibleForReward ? "bg-gradient-to-br from-sovereign-gold/20 to-amber-100 border border-sovereign-gold/30" : "bg-gradient-to-br from-orange-100 to-orange-200 border border-orange-200"
                }`}
              >
                {isEligibleForReward ? (
                  <span className="text-3xl font-bold text-sovereign-gold">
                    ${todaysClaim.rewardAmount.toFixed(2)}
                  </span>
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="text-orange-600 text-lg font-semibold">
                      ${todaysClaim.rewardAmount.toFixed(2)}
                    </span>
                    <span className="text-xs text-orange-500 font-medium mt-1">Pending</span>
                  </div>
                )}
              </motion.div>
              
              <h3 className="text-lg font-bold mb-1">{todaysClaim.reward}</h3>
              <p className="text-sm text-gray-500 mb-4">Day {currentStreak + 1} of your streak</p>
              
              {isEligibleForReward ? (
                <>
                  <Button 
                    className="w-full mb-2 bg-sovereign-gold hover:bg-amber-500 text-midnight-onyx" 
                    onClick={() => claimReward.mutate(todaysClaim.day)}
                    disabled={claimReward.isPending}
                  >
                    {claimReward.isPending ? "Claiming..." : "Claim Reward"}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={handleDismiss}
                  >
                    Claim Later
                  </Button>
                </>
              ) : (
                <div className="space-y-3 w-full">
                  <div className="p-3 bg-orange-50 rounded-lg border border-orange-200 text-sm text-orange-700">
                    <p className="font-medium mb-1">Make more transactions to qualify</p>
                    <p>You need to complete at least 2 transactions each day to earn your daily reward.</p>
                  </div>
                  
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={handleDismiss}
                  >
                    Got It
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Reward Reveal Dialog */}
      <Dialog open={showRewardCard} onOpenChange={setShowRewardCard}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          <div className="flex flex-col items-center">
            <div className="w-full bg-gradient-to-b from-sovereign-gold to-amber-600 p-8 flex flex-col items-center justify-center text-midnight-onyx">
              <h2 className="text-2xl font-bold mb-2 text-midnight-onyx">Your Daily Reward</h2>
              <p className="text-sm text-midnight-onyx/80 text-center mb-6">
                Click the card to reveal your reward!
              </p>
              
              {/* Reward Card */}
              <motion.div 
                className="w-60 h-60 rounded-xl flex items-center justify-center cursor-pointer shadow-lg overflow-hidden"
                onClick={handleRevealReward}
                whileHover={!isRevealed ? { scale: 1.03 } : {}}
                whileTap={!isRevealed ? { scale: 0.97 } : {}}
              >
                {/* Front face - hidden reward */}
                {!isRevealed ? (
                  <div className="bg-gradient-to-br from-gray-800 to-gray-900 w-full h-full flex flex-col items-center justify-center">
                    <motion.div 
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 2,
                        repeatType: "reverse",
                      }}
                    >
                      <i className="ri-gift-line text-9xl text-yellow-500 mb-4"></i>
                    </motion.div>
                    <p className="text-white font-bold text-lg">Tap to Reveal</p>
                  </div>
                ) : (
                  // Revealed reward
                  <motion.div 
                    className="bg-gradient-to-br from-yellow-400 to-yellow-600 w-full h-full flex flex-col items-center justify-center"
                    initial={{ opacity: 0, scale: 0.5, rotateY: 90 }}
                    animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                    >
                      <span className="block text-6xl font-bold text-white mb-2">
                        ${rewardAmount?.toFixed(2)}
                      </span>
                      <p className="text-white/90 text-lg font-medium text-center">Daily Reward</p>
                    </motion.div>
                  </motion.div>
                )}
              </motion.div>
              
              <p className="text-xs text-midnight-onyx/70 mt-6 max-w-xs text-center">
                {isRevealed 
                  ? "Congratulations! Your reward has been added to your account." 
                  : "Tap on the card to reveal your reward!"}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Calendar dialog - Full month view */}
      <Dialog open={showCalendarDialog} onOpenChange={setShowCalendarDialog}>
        <DialogContent className="sm:max-w-md md:max-w-xl w-[90%] max-h-[90vh] overflow-y-auto">
          <DialogHeader className="pb-0">
            <div className="flex items-center justify-between mb-2">
              <button 
                onClick={() => setShowCalendarDialog(false)} 
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors shadow-sm"
              >
                <i className="ri-arrow-left-line text-2xl text-gray-800"></i>
              </button>
              <DialogTitle className="text-center text-xl flex-1 mr-8">Rewards Calendar</DialogTitle>
            </div>
            <DialogDescription className="text-center">
              View your rewards for the entire month
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col items-center py-4">
            {/* Streak and transaction status display */}
            <div className="w-full flex justify-between items-center mb-6 px-2">
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-sovereign-gold to-amber-500 flex items-center justify-center text-midnight-onyx mr-3">
                  <span className="text-xl font-bold">{currentStreak}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold">Current Streak</p>
                  <p className="text-xs text-gray-500">Keep it going!</p>
                </div>
              </div>
              
              <div className="bg-gray-100 rounded-full h-7 w-36 p-1">
                <div 
                  className={`h-5 rounded-full flex items-center justify-center text-xs font-medium text-white ${
                    transactionCount >= 2 ? 'bg-green-500 w-full' : 'bg-orange-400'
                  }`}
                  style={{ width: `${Math.min(transactionCount/2 * 100, 100)}%` }}
                >
                  {transactionCount}/2 Transactions
                </div>
              </div>
            </div>
            
            <h3 className="text-xl font-bold mb-4">
              {selectedDate ? selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' }) : ''}
            </h3>
            
            <div className="p-4 border rounded-lg bg-white shadow-sm">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border border-gray-200 p-2 bg-white w-full max-w-full overflow-visible z-10"
                // Make sure calendar has proper z-index and is visible
                styles={{
                  head_cell: { width: '100%' },
                  cell: { width: '100%' },
                  button: { width: '100%' },
                  nav_button: { 
                    opacity: 1,
                    backgroundColor: 'var(--accent-bg)',
                    color: 'var(--accent-fg)'
                  }
                }}
              />
              
              {/* Reward Info for Selected Date */}
              {selectedDate && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-4 p-4 rounded-lg bg-amber-50 border border-amber-200"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium text-gray-700">
                        {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </h4>
                      {(() => {
                        const dateStr = selectedDate.toISOString().split('T')[0];
                        const rewardData = calendarRewards.get(dateStr);
                        
                        if (!rewardData) return <p className="text-sm text-gray-500">No reward data</p>;
                        
                        return (
                          <>
                            <p className="text-xl font-bold text-sovereign-gold">${rewardData.amount.toFixed(2)}</p>
                            <p className="text-sm mt-1">
                              {rewardData.claimed ? (
                                <span className="text-green-600 font-medium">✓ Claimed</span>
                              ) : rewardData.eligible ? (
                                <span className="text-amber-600 font-medium">Eligible to claim</span>
                              ) : (
                                <span className="text-orange-600 font-medium">Complete 2 transactions</span>
                              )}
                            </p>
                          </>
                        );
                      })()}
                    </div>
                    
                    {(() => {
                      const dateStr = selectedDate.toISOString().split('T')[0];
                      const rewardData = calendarRewards.get(dateStr);
                      
                      if (!rewardData || rewardData.claimed) return null;
                      
                      if (rewardData.eligible) {
                        return (
                          <Button
                            className="bg-sovereign-gold hover:bg-amber-500 text-midnight-onyx"
                            onClick={() => {
                              // Show celebration animation
                              setShowCelebration(true);
                              setTimeout(() => setShowCelebration(false), 3000);
                              
                              // Mark as claimed
                              const newMap = new Map(calendarRewards);
                              newMap.set(dateStr, {...rewardData, claimed: true});
                              setCalendarRewards(newMap);
                              
                              // Show toast
                              toast({
                                title: "Reward Claimed!",
                                description: `You've earned $${rewardData.amount.toFixed(2)}!`,
                              });
                            }}
                          >
                            Claim Reward
                          </Button>
                        );
                      }
                      
                      return (
                        <div className="px-3 py-2 bg-orange-100 text-orange-800 rounded-lg text-sm">
                          <span className="font-medium">{2 - transactionCount} more</span> transactions needed
                        </div>
                      );
                    })()}
                  </div>
                </motion.div>
              )}
              
              {/* Legend */}
              <div className="mt-4 flex gap-4 text-xs">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                  <span>Claimed</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div>
                  <span>Eligible</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-orange-400 mr-2"></div>
                  <span>Pending</span>
                </div>
              </div>
            </div>
            
            {/* Transaction Simulator */}
            <div className="w-full mt-6 mb-2 p-4 rounded-lg border border-gray-200 bg-gray-50">
              <h4 className="font-medium text-gray-700 mb-2">Complete Transactions</h4>
              <p className="text-sm text-gray-500 mb-3">
                For demo purposes, simulate transactions to qualify for rewards
              </p>
              
              <motion.div
                whileTap={{ scale: 0.98 }}
                className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all mb-3 cursor-pointer"
                onClick={() => {
                  // Simulate transaction
                  const newCount = Math.min(transactionCount + 1, 2); // Max of 2
                  setTransactionCount(newCount);
                  localStorage.setItem("dailyTxCount", newCount.toString());
                  
                  // Update eligibility status
                  setIsEligibleForReward(newCount >= 2);
                  
                  // Show toast
                  toast({
                    title: "Transaction Completed",
                    description: newCount >= 2 
                      ? "You're now eligible for today's reward!" 
                      : `Complete ${2 - newCount} more transactions to qualify`,
                  });
                  
                  // Update calendar rewards data for today
                  const today = new Date();
                  const todayStr = today.toISOString().split('T')[0];
                  const todayData = calendarRewards.get(todayStr);
                  
                  if (todayData) {
                    const newMap = new Map(calendarRewards);
                    newMap.set(todayStr, {...todayData, eligible: newCount >= 2});
                    setCalendarRewards(newMap);
                  }
                }}
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center mr-3">
                    <div className="w-5 h-5 text-amber-600">+</div>
                  </div>
                  <div>
                    <p className="font-medium">Simulate Transaction</p>
                    <p className="text-xs text-gray-500">Add one transaction to your daily count</p>
                  </div>
                </div>
              </motion.div>
              
              <Button 
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  // Reset transaction count
                  setTransactionCount(0);
                  localStorage.setItem("dailyTxCount", "0");
                  setIsEligibleForReward(false);
                  
                  // Update calendar rewards data for today
                  const today = new Date();
                  const todayStr = today.toISOString().split('T')[0];
                  const todayData = calendarRewards.get(todayStr);
                  
                  if (todayData) {
                    const newMap = new Map(calendarRewards);
                    newMap.set(todayStr, {...todayData, eligible: false, claimed: false});
                    setCalendarRewards(newMap);
                  }
                  
                  toast({
                    title: "Reset Transactions",
                    description: "Transaction count has been reset to 0",
                  });
                }}
              >
                Reset Transactions
              </Button>
            </div>
            
            <div className="flex space-x-3 w-full">
              <Button 
                variant="outline"
                className="flex-1" 
                onClick={() => setShowCalendarDialog(false)}
              >
                Close
              </Button>
              
              <Button 
                className="flex-1 bg-sovereign-gold hover:bg-amber-500 text-midnight-onyx"
                onClick={() => {
                  setShowCalendarDialog(false);
                  if (isEligibleForReward && todaysClaim && !todaysClaim.isClaimed) {
                    setShowRewardDialog(true);
                  }
                }}
              >
                {isEligibleForReward ? "Claim Today's Reward" : "Continue"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}