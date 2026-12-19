import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

// A simulated transaction
interface Transaction {
  id: number;
  amount: number;
  description: string;
  roundup: number;
  date: Date;
}

// Component definition
export default function RoundUpSavings() {
  const [isEnabled, setIsEnabled] = useState(true);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch round-up savings data (simulated)
  const { data: savingsData, isLoading: isLoadingSavings } = useQuery({
    queryKey: ["/api/roundup-savings"],
    queryFn: async () => {
      // In a real app, this would fetch from an API
      // For now, return simulated data
      return {
        enabled: true,
        totalSaved: 87.32,
        thisMonth: 23.45,
        recentTransactions: [
          {
            id: 1,
            amount: 4.75,
            description: "Coffee Shop",
            roundup: 0.25,
            date: new Date(Date.now() - 86400000), // yesterday
          },
          {
            id: 2,
            amount: 12.30,
            description: "Lunch",
            roundup: 0.70,
            date: new Date(Date.now() - 172800000), // 2 days ago
          },
          {
            id: 3,
            amount: 35.42,
            description: "Groceries",
            roundup: 0.58,
            date: new Date(Date.now() - 259200000), // 3 days ago
          },
        ],
      };
    },
    staleTime: 60000,
  });

  // Toggle the round-up feature
  const toggleRoundUp = useMutation({
    mutationFn: async (enabled: boolean) => {
      // In a real app, this would call an API
      // For now, just simulate the behavior
      console.log("Setting round-up to:", enabled);
      return { success: true, enabled };
    },
    onSuccess: (data) => {
      setIsEnabled(data.enabled);
      toast({
        title: data.enabled ? "Round-Up Savings Enabled" : "Round-Up Savings Disabled",
        description: data.enabled 
          ? "Your transactions will now be rounded up" 
          : "Your transactions will no longer be rounded up",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/roundup-savings"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  // Handle withdrawal of savings
  const withdrawSavings = useMutation({
    mutationFn: async (amount: number) => {
      // In a real app, this would call an API
      // For now, just simulate the behavior
      console.log("Withdrawing:", amount);
      
      // Validate the withdrawal amount
      if (amount <= 0) {
        throw new Error("Amount must be greater than zero");
      }
      
      if (amount > (savingsData?.totalSaved || 0)) {
        throw new Error("Amount exceeds available savings");
      }
      
      return { success: true, amount };
    },
    onSuccess: (data) => {
      toast({
        title: "Withdrawal Initiated",
        description: `$${data.amount.toFixed(2)} will be transferred to your main balance`,
      });
      setWithdrawalAmount("");
      setIsWithdrawDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/roundup-savings"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Withdrawal Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Format date to display in a readable format
  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // Handle toggle change
  const handleToggleChange = (checked: boolean) => {
    toggleRoundUp.mutate(checked);
  };

  // Handle withdrawal submission
  const handleWithdraw = () => {
    const amount = parseFloat(withdrawalAmount);
    if (isNaN(amount)) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid number",
        variant: "destructive",
      });
      return;
    }
    
    withdrawSavings.mutate(amount);
  };

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-bold">Round-Up Savings</h3>
            <p className="text-sm text-gray-500">Automatically save your spare change</p>
          </div>
          <Switch 
            checked={isEnabled} 
            onCheckedChange={handleToggleChange}
            disabled={toggleRoundUp.isPending}
          />
        </div>
        
        {isLoadingSavings ? (
          <div className="space-y-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-10 w-32" />
          </div>
        ) : (
          <>
            <div className="flex justify-between items-end mb-6">
              <div>
                <p className="text-sm text-gray-500">Total Saved</p>
                <p className="text-3xl font-bold">${savingsData?.totalSaved.toFixed(2)}</p>
                <p className="text-xs text-gray-500">
                  ${savingsData?.thisMonth.toFixed(2)} this month
                </p>
              </div>
              
              <Dialog open={isWithdrawDialogOpen} onOpenChange={setIsWithdrawDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">Withdraw</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Withdraw Savings</DialogTitle>
                    <DialogDescription>
                      Enter the amount you would like to withdraw. This will be transferred to your main balance.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="py-4">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount</Label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500">$</span>
                        </div>
                        <Input
                          id="amount"
                          placeholder="0.00"
                          className="pl-8"
                          type="number"
                          step="0.01"
                          min="0"
                          max={savingsData?.totalSaved}
                          value={withdrawalAmount}
                          onChange={(e) => setWithdrawalAmount(e.target.value)}
                        />
                      </div>
                      <p className="text-xs text-gray-500">
                        Available: ${savingsData?.totalSaved.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsWithdrawDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleWithdraw} disabled={withdrawSavings.isPending}>
                      {withdrawSavings.isPending ? "Processing..." : "Withdraw"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            
            <div>
              <h4 className="text-sm font-medium mb-2">Recent Round-Ups</h4>
              
              {savingsData?.recentTransactions && savingsData.recentTransactions.length > 0 ? (
                <div className="space-y-3">
                  {savingsData.recentTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{transaction.description}</p>
                        <p className="text-xs text-gray-500">{formatDate(transaction.date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${transaction.amount.toFixed(2)}</p>
                        <p className="text-xs text-green-600">+${transaction.roundup.toFixed(2)} saved</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-center text-gray-500 py-4">
                  No round-up transactions yet. Start making purchases to save!
                </p>
              )}
            </div>
          </>
        )}
      </Card>
      
      {/* How it works section */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <h4 className="font-semibold mb-2 text-blue-800">How Round-Up Savings Works</h4>
        <ul className="text-sm text-blue-700 space-y-1 list-disc pl-5">
          <li>Every transaction gets rounded up to the nearest dollar</li>
          <li>The difference is automatically saved in your round-up account</li>
          <li>Withdraw your savings to your main balance anytime</li>
          <li>Watch your small change grow into significant savings over time</li>
        </ul>
      </Card>
    </div>
  );
}