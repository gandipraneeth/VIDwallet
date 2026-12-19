import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import RoundUpSavingsComponent from "@/components/RoundUpSavings";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";

export default function RoundUpSavingsPage() {
  const [tab, setTab] = useState("savings");
  const [, setLocation] = useLocation();
  
  // Fetch savings goals data (simulated)
  const { data: goalsData } = useQuery({
    queryKey: ["/api/savings-goals"],
    queryFn: async () => {
      // In a real app, this would fetch from an API
      return [
        {
          id: 1,
          name: "Vacation Fund",
          target: 500,
          current: 210,
          icon: "ri-plane-line",
        },
        {
          id: 2,
          name: "New Phone",
          target: 1000,
          current: 320,
          icon: "ri-smartphone-line",
        },
        {
          id: 3,
          name: "Emergency Fund",
          target: 2000,
          current: 750,
          icon: "ri-shield-keyhole-line",
        },
      ];
    },
    staleTime: 60000,
  });
  
  // Calculate total contribution across all goals
  const { data: savingsData } = useQuery({
    queryKey: ["/api/roundup-savings"],
    queryFn: async () => {
      // In a real app, this would fetch from an API
      return {
        totalSaved: 87.32,
        thisMonth: 23.45,
        totalTransactions: 42,
        estimatedYearly: 280.50,
      };
    },
    staleTime: 60000,
  });

  const handleBack = () => {
    setLocation("/");
  };
  
  return (
    <div className="flex-1 pb-20">
      <AppHeader 
        title="Round-Up Savings" 
        showBackButton={true} 
        onBack={handleBack}
      />
      <div className="px-4 py-4">
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="savings">My Savings</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
          </TabsList>
          
          <TabsContent value="savings" className="mt-4 space-y-4">
            {/* Main Round-Up Component */}
            <RoundUpSavingsComponent />
            
            {/* Savings Stats */}
            <Card className="p-4">
              <h3 className="text-lg font-bold mb-4">Savings Impact</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-500">Total Transactions</p>
                  <p className="text-2xl font-bold">{savingsData?.totalTransactions || 0}</p>
                </div>
                
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-500">Est. Yearly Savings</p>
                  <p className="text-2xl font-bold">${savingsData?.estimatedYearly?.toFixed(2) || "0.00"}</p>
                </div>
              </div>
              
              <div className="mt-6">
                <h4 className="text-sm font-medium mb-2">Your Savings Journey</h4>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, (savingsData?.totalSaved || 0) / 5)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-gray-500">$0</p>
                  <p className="text-xs text-gray-500">$500</p>
                </div>
              </div>
            </Card>
            
            {/* Information Card */}
            <Card className="bg-gradient-to-r from-gray-900 to-black text-white p-5">
              <div className="flex items-start gap-4">
                <div className="bg-white/10 p-3 rounded-full">
                  <i className="ri-coins-line text-2xl"></i>
                </div>
                <div>
                  <h3 className="font-bold text-lg">Small change, big impact</h3>
                  <p className="text-sm text-white/80 my-2">
                    By saving just a few cents on each transaction, you can build a significant 
                    savings fund without even noticing.
                  </p>
                  <p className="text-xs text-white/60">
                    The average VID user saves $280 per year with Round-Up Savings.
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
          
          <TabsContent value="goals" className="mt-4">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Savings Goals</h3>
                <Button variant="outline" size="sm">
                  <i className="ri-add-line mr-1"></i> New Goal
                </Button>
              </div>
              
              {goalsData && goalsData.length > 0 ? (
                <div className="space-y-4">
                  {goalsData.map(goal => (
                    <Card key={goal.id} className="p-4">
                      <div className="flex gap-4 items-center mb-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                          <i className={`${goal.icon} text-lg`}></i>
                        </div>
                        <div>
                          <h4 className="font-medium">{goal.name}</h4>
                          <p className="text-sm text-gray-500">
                            ${goal.current.toFixed(2)} of ${goal.target.toFixed(2)}
                          </p>
                        </div>
                      </div>
                      
                      <Progress 
                        value={(goal.current / goal.target) * 100} 
                        className="h-2 mb-2"
                      />
                      
                      <div className="flex justify-end">
                        <Button variant="ghost" size="sm">
                          <i className="ri-coin-line mr-1"></i> Contribute
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-6 flex flex-col items-center justify-center bg-gray-50">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                    <i className="ri-flag-line text-2xl text-gray-400"></i>
                  </div>
                  <h3 className="font-medium text-lg mb-1">No savings goals yet</h3>
                  <p className="text-sm text-gray-500 text-center mb-4">
                    Create a savings goal to start directing your round-up savings toward 
                    something specific.
                  </p>
                  <Button>
                    <i className="ri-add-line mr-1"></i> Create Your First Goal
                  </Button>
                </Card>
              )}
              
              <Card className="p-4 bg-blue-50 border-blue-200">
                <h4 className="font-semibold mb-2 text-blue-800">Tips for Effective Saving</h4>
                <ul className="text-sm text-blue-700 space-y-1 list-disc pl-5">
                  <li>Set specific goals with deadlines</li>
                  <li>Start small and gradually increase your targets</li>
                  <li>Celebrate milestones along the way</li>
                  <li>Allocate your round-up savings to different goals</li>
                </ul>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}