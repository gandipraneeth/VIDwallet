import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";

// Types
interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: "credit" | "debit";
  category: string;
  date: Date;
  merchant: string;
  status: "completed" | "pending" | "failed";
}

interface SearchFilters {
  dateRange: {
    from: Date | undefined;
    to: Date | undefined;
  };
  amountRange: {
    min: number | undefined;
    max: number | undefined;
  };
  type: string[];
  category: string[];
  status: string[];
  keyword: string;
}

// Mock transaction data
const transactionsData: Transaction[] = [
  {
    id: "t1",
    title: "Lunch at Chipotle",
    amount: 12.99,
    type: "debit",
    category: "Food",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    merchant: "Chipotle",
    status: "completed",
  },
  {
    id: "t2",
    title: "Salary Deposit",
    amount: 3500.00,
    type: "credit",
    category: "Income",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 7 days ago
    merchant: "ACME Corp",
    status: "completed",
  },
  {
    id: "t3",
    title: "Amazon Purchase",
    amount: 67.45,
    type: "debit",
    category: "Shopping",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
    merchant: "Amazon",
    status: "completed",
  },
  {
    id: "t4",
    title: "Netflix Subscription",
    amount: 14.99,
    type: "debit",
    category: "Entertainment",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
    merchant: "Netflix",
    status: "completed",
  },
  {
    id: "t5",
    title: "Uber Ride",
    amount: 24.50,
    type: "debit",
    category: "Transportation",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1), // 1 day ago
    merchant: "Uber",
    status: "completed",
  },
  {
    id: "t6",
    title: "Friend Payment",
    amount: 50.00,
    type: "credit",
    category: "Transfer",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4), // 4 days ago
    merchant: "John Smith",
    status: "completed",
  },
  {
    id: "t7",
    title: "Bill Payment",
    amount: 120.75,
    type: "debit",
    category: "Utilities",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6), // 6 days ago
    merchant: "Electric Company",
    status: "pending",
  },
  {
    id: "t8",
    title: "ATM Withdrawal",
    amount: 200.00,
    type: "debit",
    category: "Cash",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    merchant: "ATM",
    status: "completed",
  },
];

// Available filter options
const typeOptions = ["credit", "debit"];
const categoryOptions = [
  "Food", "Shopping", "Entertainment", "Transportation", 
  "Utilities", "Income", "Transfer", "Cash", "Other"
];
const statusOptions = ["completed", "pending", "failed"];

// Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

// Format date
const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

// Get transaction icon by category
const getTransactionIcon = (category: string): string => {
  const icons: Record<string, string> = {
    Food: "ri-restaurant-line",
    Shopping: "ri-shopping-bag-line",
    Entertainment: "ri-film-line",
    Transportation: "ri-taxi-line",
    Utilities: "ri-home-gear-line",
    Income: "ri-money-dollar-circle-line",
    Transfer: "ri-exchange-funds-line",
    Cash: "ri-bank-line",
    Other: "ri-price-tag-3-line",
  };
  
  return icons[category] || icons.Other;
};

// Get transaction color by category
const getTransactionColor = (category: string): string => {
  const colors: Record<string, string> = {
    Food: "bg-green-100 text-green-800",
    Shopping: "bg-purple-100 text-purple-800",
    Entertainment: "bg-pink-100 text-pink-800",
    Transportation: "bg-blue-100 text-blue-800",
    Utilities: "bg-yellow-100 text-yellow-800",
    Income: "bg-emerald-100 text-emerald-800",
    Transfer: "bg-indigo-100 text-indigo-800",
    Cash: "bg-gray-100 text-gray-800",
    Other: "bg-gray-100 text-gray-800",
  };
  
  return colors[category] || colors.Other;
};

// Get transaction status color
const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    completed: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    failed: "bg-red-100 text-red-800",
  };
  
  return colors[status] || "bg-gray-100 text-gray-800";
};

// Check if a date is within a range
const isDateInRange = (date: Date, from?: Date, to?: Date): boolean => {
  if (!from && !to) return true;
  
  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);
  
  if (from && to) {
    const fromDate = new Date(from);
    fromDate.setHours(0, 0, 0, 0);
    
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
    
    return checkDate >= fromDate && checkDate <= toDate;
  }
  
  if (from) {
    const fromDate = new Date(from);
    fromDate.setHours(0, 0, 0, 0);
    return checkDate >= fromDate;
  }
  
  if (to) {
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
    return checkDate <= toDate;
  }
  
  return true;
};

// Check if amount is within range
const isAmountInRange = (amount: number, min?: number, max?: number): boolean => {
  if (min !== undefined && max !== undefined) {
    return amount >= min && amount <= max;
  }
  
  if (min !== undefined) {
    return amount >= min;
  }
  
  if (max !== undefined) {
    return amount <= max;
  }
  
  return true;
};

// Filter transactions based on filters
const filterTransactions = (
  transactions: Transaction[],
  filters: SearchFilters
): Transaction[] => {
  return transactions.filter(transaction => {
    // Filter by date range
    if (!isDateInRange(
      transaction.date,
      filters.dateRange.from,
      filters.dateRange.to
    )) {
      return false;
    }
    
    // Filter by amount range
    if (!isAmountInRange(
      transaction.amount,
      filters.amountRange.min,
      filters.amountRange.max
    )) {
      return false;
    }
    
    // Filter by type
    if (filters.type.length > 0 && !filters.type.includes(transaction.type)) {
      return false;
    }
    
    // Filter by category
    if (filters.category.length > 0 && !filters.category.includes(transaction.category)) {
      return false;
    }
    
    // Filter by status
    if (filters.status.length > 0 && !filters.status.includes(transaction.status)) {
      return false;
    }
    
    // Filter by keyword
    if (filters.keyword && filters.keyword.trim() !== "") {
      const keyword = filters.keyword.toLowerCase();
      return (
        transaction.title.toLowerCase().includes(keyword) ||
        transaction.merchant.toLowerCase().includes(keyword) ||
        transaction.category.toLowerCase().includes(keyword)
      );
    }
    
    return true;
  });
};

// Date picker component
const DateRangePicker = ({ 
  dateRange, 
  onDateChange 
}: { 
  dateRange: { from: Date | undefined; to: Date | undefined };
  onDateChange: (range: { from: Date | undefined; to: Date | undefined }) => void;
}) => {
  const [isFromOpen, setIsFromOpen] = useState(false);
  const [isToOpen, setIsToOpen] = useState(false);
  
  return (
    <div className="flex flex-col space-y-2">
      <h3 className="text-sm font-medium">Date Range</h3>
      <div className="flex space-x-2">
        <Popover open={isFromOpen} onOpenChange={setIsFromOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="text-xs justify-start flex-1"
            >
              <i className="ri-calendar-line mr-2"></i>
              {dateRange.from ? formatDate(dateRange.from) : "From date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={dateRange.from}
              onSelect={(date) => {
                onDateChange({ ...dateRange, from: date || undefined });
                setIsFromOpen(false);
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        
        <Popover open={isToOpen} onOpenChange={setIsToOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="text-xs justify-start flex-1"
            >
              <i className="ri-calendar-line mr-2"></i>
              {dateRange.to ? formatDate(dateRange.to) : "To date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={dateRange.to}
              onSelect={(date) => {
                onDateChange({ ...dateRange, to: date || undefined });
                setIsToOpen(false);
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

// Transaction item component
const TransactionItem = ({ transaction }: { transaction: Transaction }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-gray-50"
    >
      <div className="flex items-center">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${getTransactionColor(transaction.category)}`}>
          <i className={`${getTransactionIcon(transaction.category)} text-lg`}></i>
        </div>
        <div>
          <div className="flex items-center">
            <p className="font-medium">{transaction.title}</p>
            <Badge variant="outline" className={`ml-2 text-xs ${getStatusColor(transaction.status)}`}>
              {transaction.status}
            </Badge>
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <span>{formatDate(transaction.date)}</span>
            <span className="mx-1">•</span>
            <span>{transaction.merchant}</span>
          </div>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-semibold ${transaction.type === "credit" ? "text-green-600" : "text-red-600"}`}>
          {transaction.type === "credit" ? "+" : "-"}
          {formatCurrency(transaction.amount)}
        </p>
        <Badge variant="outline" className="text-xs">{transaction.category}</Badge>
      </div>
    </motion.div>
  );
};

// Quick filter buttons
const QuickFilterButton = ({ 
  label, 
  active, 
  onClick 
}: { 
  label: string; 
  active: boolean; 
  onClick: () => void 
}) => (
  <Button
    variant={active ? "default" : "outline"}
    size="sm"
    className={`rounded-full text-xs ${active ? "bg-black text-white" : ""}`}
    onClick={onClick}
  >
    {label}
  </Button>
);

// Quick date range options
const quickDateRanges = [
  { label: "Today", days: 0 },
  { label: "Yesterday", days: 1 },
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "This month", days: -1 }, // Special code for this month
  { label: "Last month", days: -2 }, // Special code for last month
];

// Main search component
export default function AdvancedSearch() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>(transactionsData);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>(transactionsData);
  const [activeQuickFilter, setActiveQuickFilter] = useState<string | null>(null);
  
  // Filter state
  const [filters, setFilters] = useState<SearchFilters>({
    dateRange: { from: undefined, to: undefined },
    amountRange: { min: undefined, max: undefined },
    type: [],
    category: [],
    status: [],
    keyword: "",
  });
  
  // Track active filters count
  const getActiveFiltersCount = (): number => {
    let count = 0;
    
    if (filters.dateRange.from || filters.dateRange.to) count++;
    if (filters.amountRange.min !== undefined || filters.amountRange.max !== undefined) count++;
    if (filters.type.length > 0) count++;
    if (filters.category.length > 0) count++;
    if (filters.status.length > 0) count++;
    if (filters.keyword && filters.keyword.trim() !== "") count++;
    
    return count;
  };
  
  // Apply filters
  const applyFilters = () => {
    const filtered = filterTransactions(transactions, filters);
    setFilteredTransactions(filtered);
    setOpen(false);
  };
  
  // Reset filters
  const resetFilters = () => {
    setFilters({
      dateRange: { from: undefined, to: undefined },
      amountRange: { min: undefined, max: undefined },
      type: [],
      category: [],
      status: [],
      keyword: "",
    });
    setActiveQuickFilter(null);
    setFilteredTransactions(transactions);
  };
  
  // Handle quick filter change
  const handleQuickFilterChange = (filter: string, days: number) => {
    // Clear existing date range
    const newFilters: SearchFilters = {
      ...filters,
      dateRange: { from: undefined, to: undefined },
    };
    
    if (filter === activeQuickFilter) {
      // Toggle off if already active
      setActiveQuickFilter(null);
    } else {
      setActiveQuickFilter(filter);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (days === 0) {
        // Today
        const todayCopy = new Date(today);
        newFilters.dateRange = { 
          from: todayCopy, 
          to: todayCopy 
        };
      } else if (days === 1) {
        // Yesterday
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        newFilters.dateRange = { 
          from: yesterday, 
          to: yesterday 
        };
      } else if (days > 0) {
        // Last X days
        const pastDate = new Date(today);
        pastDate.setDate(pastDate.getDate() - (days - 1));
        const todayCopy = new Date(today);
        newFilters.dateRange = { 
          from: pastDate, 
          to: todayCopy 
        };
      } else if (days === -1) {
        // This month
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        newFilters.dateRange = { 
          from: firstDayOfMonth, 
          to: lastDayOfMonth 
        };
      } else if (days === -2) {
        // Last month
        const firstDayOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        newFilters.dateRange = { 
          from: firstDayOfLastMonth, 
          to: lastDayOfLastMonth 
        };
      }
    }
    
    setFilters(newFilters);
    const filtered = filterTransactions(transactions, newFilters);
    setFilteredTransactions(filtered);
  };
  
  // Simple search using the search bar
  const handleSimpleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (!query || query.trim() === "") {
      setFilteredTransactions(transactions);
      return;
    }
    
    const searchFilters: SearchFilters = {
      ...filters,
      keyword: query,
    };
    
    const filtered = filterTransactions(transactions, searchFilters);
    setFilteredTransactions(filtered);
  };
  
  return (
    <div>
      {/* Search bar */}
      <div className="flex mb-4">
        <div className="relative flex-1">
          <Input
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => handleSimpleSearch(e.target.value)}
            className="pr-10"
          />
          <button 
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            onClick={() => handleSimpleSearch("")}
          >
            {searchQuery ? (
              <i className="ri-close-line"></i>
            ) : (
              <i className="ri-search-line"></i>
            )}
          </button>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="ml-2 relative">
              <i className="ri-filter-3-line mr-1.5"></i>
              Filters
              {getActiveFiltersCount() > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 bg-black text-white text-xs">
                  {getActiveFiltersCount()}
                </Badge>
              )}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Advanced Filters</DialogTitle>
              <DialogDescription>
                Refine your search with multiple criteria
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
              {/* Date range */}
              <DateRangePicker 
                dateRange={filters.dateRange}
                onDateChange={(range) => 
                  setFilters({ ...filters, dateRange: range })
                }
              />
              
              {/* Amount range */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Amount Range</h3>
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                    <Input
                      type="number"
                      placeholder="Min"
                      className="pl-6"
                      value={filters.amountRange.min || ""}
                      onChange={(e) => {
                        const value = e.target.value === "" ? undefined : Number(e.target.value);
                        setFilters({
                          ...filters,
                          amountRange: { ...filters.amountRange, min: value },
                        });
                      }}
                    />
                  </div>
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                    <Input
                      type="number"
                      placeholder="Max"
                      className="pl-6"
                      value={filters.amountRange.max || ""}
                      onChange={(e) => {
                        const value = e.target.value === "" ? undefined : Number(e.target.value);
                        setFilters({
                          ...filters,
                          amountRange: { ...filters.amountRange, max: value },
                        });
                      }}
                    />
                  </div>
                </div>
              </div>
              
              {/* Transaction type */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Transaction Type</h3>
                <div className="flex flex-wrap gap-2">
                  {typeOptions.map((type) => (
                    <div key={type} className="flex items-center">
                      <Checkbox
                        id={`type-${type}`}
                        checked={filters.type.includes(type)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFilters({
                              ...filters,
                              type: [...filters.type, type],
                            });
                          } else {
                            setFilters({
                              ...filters,
                              type: filters.type.filter((t) => t !== type),
                            });
                          }
                        }}
                      />
                      <label
                        htmlFor={`type-${type}`}
                        className="ml-2 text-sm font-medium capitalize"
                      >
                        {type}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Categories */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Categories</h3>
                <div className="grid grid-cols-2 gap-2">
                  {categoryOptions.map((category) => (
                    <div key={category} className="flex items-center">
                      <Checkbox
                        id={`category-${category}`}
                        checked={filters.category.includes(category)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFilters({
                              ...filters,
                              category: [...filters.category, category],
                            });
                          } else {
                            setFilters({
                              ...filters,
                              category: filters.category.filter((c) => c !== category),
                            });
                          }
                        }}
                      />
                      <label
                        htmlFor={`category-${category}`}
                        className="ml-2 text-sm font-medium"
                      >
                        {category}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Status */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Status</h3>
                <div className="flex flex-wrap gap-2">
                  {statusOptions.map((status) => (
                    <div key={status} className="flex items-center">
                      <Checkbox
                        id={`status-${status}`}
                        checked={filters.status.includes(status)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFilters({
                              ...filters,
                              status: [...filters.status, status],
                            });
                          } else {
                            setFilters({
                              ...filters,
                              status: filters.status.filter((s) => s !== status),
                            });
                          }
                        }}
                      />
                      <label
                        htmlFor={`status-${status}`}
                        className="ml-2 text-sm font-medium capitalize"
                      >
                        {status}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Keyword */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Keyword</h3>
                <Input
                  placeholder="Search in title, merchant, category..."
                  value={filters.keyword}
                  onChange={(e) => 
                    setFilters({ ...filters, keyword: e.target.value })
                  }
                />
              </div>
            </div>
            
            <Separator className="my-2" />
            
            <DialogFooter>
              <div className="flex justify-between w-full">
                <Button variant="outline" onClick={resetFilters}>
                  Reset Filters
                </Button>
                <Button onClick={applyFilters} className="bg-black hover:bg-gray-800">
                  Apply Filters
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Quick filters */}
      <div className="flex space-x-2 overflow-x-auto pb-2 mb-4">
        {quickDateRanges.map((range) => (
          <QuickFilterButton
            key={range.label}
            label={range.label}
            active={activeQuickFilter === range.label}
            onClick={() => handleQuickFilterChange(range.label, range.days)}
          />
        ))}
      </div>
      
      {/* Active filters display */}
      {getActiveFiltersCount() > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {filters.dateRange.from && (
            <Badge variant="secondary" className="flex items-center gap-1">
              From: {formatDate(filters.dateRange.from)}
              <button 
                className="ml-1 hover:text-gray-900"
                onClick={() => {
                  setFilters({
                    ...filters,
                    dateRange: { ...filters.dateRange, from: undefined },
                  });
                  setActiveQuickFilter(null);
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </Badge>
          )}
          
          {filters.dateRange.to && (
            <Badge variant="secondary" className="flex items-center gap-1">
              To: {formatDate(filters.dateRange.to)}
              <button 
                className="ml-1 hover:text-gray-900"
                onClick={() => {
                  setFilters({
                    ...filters,
                    dateRange: { ...filters.dateRange, to: undefined },
                  });
                  setActiveQuickFilter(null);
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </Badge>
          )}
          
          {filters.amountRange.min !== undefined && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Min: {formatCurrency(filters.amountRange.min)}
              <button 
                className="ml-1 hover:text-gray-900"
                onClick={() => {
                  setFilters({
                    ...filters,
                    amountRange: { ...filters.amountRange, min: undefined },
                  });
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </Badge>
          )}
          
          {filters.amountRange.max !== undefined && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Max: {formatCurrency(filters.amountRange.max)}
              <button 
                className="ml-1 hover:text-gray-900"
                onClick={() => {
                  setFilters({
                    ...filters,
                    amountRange: { ...filters.amountRange, max: undefined },
                  });
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </Badge>
          )}
          
          {filters.type.map((type) => (
            <Badge key={type} variant="secondary" className="flex items-center gap-1">
              Type: {type}
              <button 
                className="ml-1 hover:text-gray-900"
                onClick={() => {
                  setFilters({
                    ...filters,
                    type: filters.type.filter((t) => t !== type),
                  });
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </Badge>
          ))}
          
          {filters.category.map((category) => (
            <Badge key={category} variant="secondary" className="flex items-center gap-1">
              Category: {category}
              <button 
                className="ml-1 hover:text-gray-900"
                onClick={() => {
                  setFilters({
                    ...filters,
                    category: filters.category.filter((c) => c !== category),
                  });
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </Badge>
          ))}
          
          {filters.status.map((status) => (
            <Badge key={status} variant="secondary" className="flex items-center gap-1">
              Status: {status}
              <button 
                className="ml-1 hover:text-gray-900"
                onClick={() => {
                  setFilters({
                    ...filters,
                    status: filters.status.filter((s) => s !== status),
                  });
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </Badge>
          ))}
          
          {filters.keyword && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Keyword: {filters.keyword}
              <button 
                className="ml-1 hover:text-gray-900"
                onClick={() => {
                  setFilters({ ...filters, keyword: "" });
                  setSearchQuery("");
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </Badge>
          )}
          
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs text-gray-500 hover:text-gray-800"
            onClick={resetFilters}
          >
            Clear All
          </Button>
        </div>
      )}
      
      {/* Results */}
      <Card>
        <CardContent className="p-0">
          <div className="p-2 border-b flex items-center justify-between text-sm">
            <span>
              {filteredTransactions.length} {filteredTransactions.length === 1 ? "transaction" : "transactions"} found
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 text-xs">
                  <i className="ri-sort-desc mr-1.5"></i> Sort by
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Date (Newest first)</DropdownMenuItem>
                <DropdownMenuItem>Date (Oldest first)</DropdownMenuItem>
                <DropdownMenuItem>Amount (High to low)</DropdownMenuItem>
                <DropdownMenuItem>Amount (Low to high)</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div>
            <AnimatePresence>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction) => (
                  <TransactionItem key={transaction.id} transaction={transaction} />
                ))
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-10"
                >
                  <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <i className="ri-search-line text-3xl text-gray-400"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-2">No transactions found</h3>
                  <p className="text-gray-500 max-w-xs mx-auto">
                    Try adjusting your search criteria or filters to find what you're looking for
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}