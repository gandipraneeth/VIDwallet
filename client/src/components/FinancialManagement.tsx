import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

// Types
export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: Date;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  period: "weekly" | "monthly" | "yearly";
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: Date;
  icon: string;
}

// Sample data
const expensesData: Expense[] = [
  {
    id: "e1",
    amount: 45.75,
    category: "Food",
    description: "Lunch at Chipotle",
    date: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  {
    id: "e2",
    amount: 120.50,
    category: "Shopping",
    description: "Amazon purchase",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
  },
  {
    id: "e3",
    amount: 35.00,
    category: "Transportation",
    description: "Uber ride",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
  },
  {
    id: "e4",
    amount: 9.99,
    category: "Entertainment",
    description: "Netflix subscription",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
  },
  {
    id: "e5",
    amount: 75.00,
    category: "Utilities",
    description: "Electricity bill",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
  },
];

const budgetsData: Budget[] = [
  {
    id: "b1",
    category: "Food",
    limit: 600,
    spent: 345.25,
    period: "monthly",
  },
  {
    id: "b2",
    category: "Entertainment",
    limit: 200,
    spent: 179.98,
    period: "monthly",
  },
  {
    id: "b3",
    category: "Shopping",
    limit: 300,
    spent: 250.50,
    period: "monthly",
  },
  {
    id: "b4",
    category: "Transportation",
    limit: 150,
    spent: 85.45,
    period: "monthly",
  },
];

const savingsGoalsData: SavingsGoal[] = [
  {
    id: "s1",
    name: "Vacation Fund",
    targetAmount: 2000,
    currentAmount: 950,
    targetDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90), // 90 days from now
    icon: "ri-plane-line",
  },
  {
    id: "s2",
    name: "New Laptop",
    targetAmount: 1500,
    currentAmount: 500,
    targetDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60), // 60 days from now
    icon: "ri-macbook-line",
  },
  {
    id: "s3",
    name: "Emergency Fund",
    targetAmount: 5000,
    currentAmount: 2500,
    targetDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180), // 180 days from now
    icon: "ri-shield-star-line",
  },
];

// Category colors
const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    Food: "bg-green-100 text-green-800",
    Shopping: "bg-purple-100 text-purple-800",
    Transportation: "bg-blue-100 text-blue-800",
    Entertainment: "bg-pink-100 text-pink-800",
    Utilities: "bg-yellow-100 text-yellow-800",
    Default: "bg-gray-100 text-gray-800",
  };
  
  return colors[category] || colors.Default;
};

// Category icons
const getCategoryIcon = (category: string): string => {
  const icons: Record<string, string> = {
    Food: "ri-restaurant-line",
    Shopping: "ri-shopping-bag-line",
    Transportation: "ri-taxi-line",
    Entertainment: "ri-film-line",
    Utilities: "ri-home-gear-line",
    Default: "ri-price-tag-3-line",
  };
  
  return icons[category] || icons.Default;
};

// Format date
const formatDate = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  
  return new Intl.DateTimeFormat('en-US', options).format(date);
};

// Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

// Format percentage
const formatPercentage = (value: number, total: number): number => {
  return Math.round((value / total) * 100);
};

// Days remaining until target date
const getDaysRemaining = (targetDate: Date): number => {
  const now = new Date();
  const diffTime = targetDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Expense Item Component
const ExpenseItem = ({ expense }: { expense: Expense }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-gray-50 rounded-lg transition-colors"
    >
      <div className="flex items-center">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${getCategoryColor(expense.category)}`}>
          <i className={`${getCategoryIcon(expense.category)} text-lg`}></i>
        </div>
        <div>
          <p className="font-medium">{expense.description}</p>
          <p className="text-xs text-gray-500">{formatDate(expense.date)}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-semibold text-red-600">-{formatCurrency(expense.amount)}</p>
        <Badge variant="outline" className={`text-xs ${getCategoryColor(expense.category)}`}>
          {expense.category}
        </Badge>
      </div>
    </motion.div>
  );
};

// Budget Item Component
const BudgetItem = ({ budget }: { budget: Budget }) => {
  const percentage = formatPercentage(budget.spent, budget.limit);
  const isWarning = percentage >= 80 && percentage < 100;
  const isExceeded = percentage >= 100;
  
  let progressColor = "bg-green-600";
  if (isWarning) progressColor = "bg-yellow-600";
  if (isExceeded) progressColor = "bg-red-600";
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className="mb-4 last:mb-0"
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${getCategoryColor(budget.category)}`}>
            <i className={`${getCategoryIcon(budget.category)} text-sm`}></i>
          </div>
          <div>
            <p className="font-medium">{budget.category}</p>
            <p className="text-xs text-gray-500">Monthly limit</p>
          </div>
        </div>
        <div className="text-right">
          <p className={`font-semibold ${isExceeded ? 'text-red-600' : ''}`}>
            {formatCurrency(budget.spent)} <span className="text-gray-500 font-normal">/ {formatCurrency(budget.limit)}</span>
          </p>
          <p className="text-xs text-gray-500">
            {isExceeded 
              ? `${formatCurrency(budget.spent - budget.limit)} over budget`
              : `${formatCurrency(budget.limit - budget.spent)} remaining`
            }
          </p>
        </div>
      </div>
      <div className="relative pt-1">
        <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(percentage, 100)}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${progressColor}`}
          ></motion.div>
        </div>
      </div>
    </motion.div>
  );
};

// Savings Goal Component
const SavingsGoalItem = ({ goal }: { goal: SavingsGoal }) => {
  const percentage = formatPercentage(goal.currentAmount, goal.targetAmount);
  const daysRemaining = getDaysRemaining(goal.targetDate);
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-xl overflow-hidden shadow-md border border-gray-100"
    >
      <div className="p-4">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
              <i className={`${goal.icon} text-blue-600`}></i>
            </div>
            <h3 className="font-bold">{goal.name}</h3>
          </div>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            {daysRemaining} days left
          </Badge>
        </div>
        
        <div className="mb-3">
          <div className="flex justify-between mb-1">
            <span className="text-sm text-gray-600">{percentage}% completed</span>
            <span className="text-sm font-medium">
              {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
            </span>
          </div>
          <Progress value={percentage} className="h-2" />
        </div>
        
        <div className="flex justify-between">
          <Button variant="outline" size="sm" className="text-xs">
            Edit Goal
          </Button>
          <Button size="sm" className="text-xs bg-black hover:bg-gray-800">
            Add Money
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

// Main Financial Management Component
export default function FinancialManagement() {
  const [expenses] = useState<Expense[]>(expensesData);
  const [budgets] = useState<Budget[]>(budgetsData);
  const [savingsGoals] = useState<SavingsGoal[]>(savingsGoalsData);
  const { toast } = useToast();
  
  // Total expenses
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  // Get expenses by category
  const expensesByCategory = expenses.reduce((acc, expense) => {
    if (!acc[expense.category]) {
      acc[expense.category] = 0;
    }
    acc[expense.category] += expense.amount;
    return acc;
  }, {} as Record<string, number>);
  
  // Add budget handler (would be implemented in a real app)
  const handleAddBudget = () => {
    toast({
      title: "Create Budget",
      description: "Budget creation form would be shown here",
    });
  };
  
  // Add savings goal handler (would be implemented in a real app)
  const handleAddSavingsGoal = () => {
    toast({
      title: "Create Savings Goal",
      description: "Savings goal creation form would be shown here",
    });
  };
  
  return (
    <Tabs defaultValue="expenses" className="w-full">
      <TabsList className="grid w-full grid-cols-3 bg-gray-100 rounded-lg h-auto">
        <TabsTrigger value="expenses" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
          <i className="ri-money-dollar-circle-line mr-1.5"></i>Expenses
        </TabsTrigger>
        <TabsTrigger value="budgets" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
          <i className="ri-funds-box-line mr-1.5"></i>Budgets
        </TabsTrigger>
        <TabsTrigger value="savings" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
          <i className="ri-safe-2-line mr-1.5"></i>Savings
        </TabsTrigger>
      </TabsList>
      
      {/* Expenses Tab */}
      <TabsContent value="expenses" className="mt-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Recent Expenses</CardTitle>
                <CardDescription>Your spending history</CardDescription>
              </div>
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                {formatCurrency(totalExpenses)} this month
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-0">
            <AnimatePresence>
              {expenses.map(expense => (
                <ExpenseItem key={expense.id} expense={expense} />
              ))}
            </AnimatePresence>
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-4">
            <Button variant="outline">
              Download Report
            </Button>
            <Button className="bg-black hover:bg-gray-800">
              Add Expense
            </Button>
          </CardFooter>
        </Card>
        
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Expense Categories</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {Object.entries(expensesByCategory).map(([category, amount]) => (
                <div key={category} className="flex justify-between items-center mb-2 last:mb-0">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${getCategoryColor(category)}`}>
                      <i className={`${getCategoryIcon(category)} text-sm`}></i>
                    </div>
                    <span>{category}</span>
                  </div>
                  <span className="font-medium">{formatCurrency(amount)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Monthly Trend</CardTitle>
            </CardHeader>
            <CardContent className="h-[180px] flex items-center justify-center">
              <div className="text-center p-4">
                <i className="ri-line-chart-line text-4xl text-gray-300 mb-2"></i>
                <p className="text-gray-500 text-sm">Expense trends visualization would appear here</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
      
      {/* Budgets Tab */}
      <TabsContent value="budgets" className="mt-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Monthly Budgets</CardTitle>
                <CardDescription>Track your spending limits</CardDescription>
              </div>
              <Button size="sm" onClick={handleAddBudget} className="bg-black hover:bg-gray-800">
                <i className="ri-add-line mr-1"></i> New Budget
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-0">
            <AnimatePresence>
              {budgets.map(budget => (
                <BudgetItem key={budget.id} budget={budget} />
              ))}
            </AnimatePresence>
          </CardContent>
          <CardFooter className="border-t pt-4">
            <p className="text-sm text-gray-500">
              <i className="ri-information-line mr-1"></i> Budgets reset on the 1st of each month
            </p>
          </CardFooter>
        </Card>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="mt-4 grid grid-cols-2 gap-4"
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Budget Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mr-2 flex-shrink-0">
                    <i className="ri-lightbulb-line text-blue-700 text-xs"></i>
                  </div>
                  <p className="text-gray-700">Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.</p>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mr-2 flex-shrink-0">
                    <i className="ri-lightbulb-line text-blue-700 text-xs"></i>
                  </div>
                  <p className="text-gray-700">Set realistic budgets you can stick to; start small and adjust as needed.</p>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mr-2 flex-shrink-0">
                    <i className="ri-lightbulb-line text-blue-700 text-xs"></i>
                  </div>
                  <p className="text-gray-700">Review your budgets weekly to stay on track with your financial goals.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Budget vs. Actual</CardTitle>
            </CardHeader>
            <CardContent className="h-[150px] flex items-center justify-center">
              <div className="text-center p-4">
                <i className="ri-pie-chart-line text-4xl text-gray-300 mb-2"></i>
                <p className="text-gray-500 text-sm">Budget comparison chart would appear here</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </TabsContent>
      
      {/* Savings Tab */}
      <TabsContent value="savings" className="mt-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Your Savings Goals</h2>
          <Button onClick={handleAddSavingsGoal} className="bg-black hover:bg-gray-800">
            <i className="ri-add-line mr-1"></i> New Goal
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {savingsGoals.map(goal => (
              <SavingsGoalItem key={goal.id} goal={goal} />
            ))}
          </AnimatePresence>
        </div>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="mt-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Savings Strategies</CardTitle>
              <CardDescription>Tips to help you save more effectively</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-3 flex-shrink-0">
                    <i className="ri-coin-line text-green-700"></i>
                  </div>
                  <div>
                    <h4 className="font-medium">Automatic Transfers</h4>
                    <p className="text-sm text-gray-600">Set up recurring transfers to your savings goals to build consistent habits.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-3 flex-shrink-0">
                    <i className="ri-money-dollar-box-line text-green-700"></i>
                  </div>
                  <div>
                    <h4 className="font-medium">Round-Up Savings</h4>
                    <p className="text-sm text-gray-600">Enable round-ups to save the spare change from your everyday purchases.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-3 flex-shrink-0">
                    <i className="ri-calendar-check-line text-green-700"></i>
                  </div>
                  <div>
                    <h4 className="font-medium">Set Realistic Timeframes</h4>
                    <p className="text-sm text-gray-600">Choose achievable target dates for your goals to maintain motivation.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </TabsContent>
    </Tabs>
  );
}