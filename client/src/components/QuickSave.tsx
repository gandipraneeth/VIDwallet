import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";

// Define category with icon information
interface Category {
  id: number;
  name: string;
  icon: string;
  color?: string;
}

// Define expense item
interface QuickSaveItem {
  amount: number;
  description: string;
  category: string;
  date: Date;
}

export default function QuickSave() {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [suggestedCategory, setSuggestedCategory] = useState<Category | null>(null);
  const { toast } = useToast();

  // Fetch categories from API
  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["/api/bill-categories"],
    staleTime: 60000,
  });

  // Auto-suggest category based on description keywords
  useEffect(() => {
    if (description && categories.length > 0) {
      // Keywords mapping to categories (this could be expanded)
      const keywordMap: Record<string, string> = {
        coffee: "Cafe",
        cafe: "Cafe",
        starbucks: "Cafe",
        uber: "Transportation",
        lyft: "Transportation",
        taxi: "Transportation",
        gas: "Transportation",
        grocery: "Groceries",
        food: "Groceries",
        restaurant: "Dining",
        dinner: "Dining",
        lunch: "Dining",
        movie: "Entertainment",
        netflix: "Entertainment",
        hulu: "Entertainment",
        spotify: "Entertainment",
        rent: "Housing",
        mortgage: "Housing",
        electric: "Utilities",
        water: "Utilities",
        phone: "Phone",
        internet: "Internet",
        doctor: "Healthcare",
        medicine: "Healthcare",
        gym: "Fitness",
      };

      // Check if description contains any keywords
      const lowerDesc = description.toLowerCase();
      let matchedCategory = null;

      // Try to find a match in keywords
      for (const [keyword, categoryName] of Object.entries(keywordMap)) {
        if (lowerDesc.includes(keyword)) {
          matchedCategory = categories.find(cat => cat.name === categoryName) || null;
          if (matchedCategory) break;
        }
      }

      // If no matched keyword, try to use the first word as a possible merchant name
      if (!matchedCategory && lowerDesc.split(" ")[0].length > 3) {
        // This could be enhanced with a more sophisticated merchant matching system
        const possibleMerchant = lowerDesc.split(" ")[0];
        
        // For demonstration, assign default categories based on first word
        // In a real app, this would check against a merchant database
        if (possibleMerchant.length > 3) {
          // Just select a sensible default category if we can't match specifically
          matchedCategory = categories[0] || null;
        }
      }

      setSuggestedCategory(matchedCategory);
    } else {
      setSuggestedCategory(null);
    }
  }, [description, categories]);

  // Handle quick save submission
  const handleQuickSave = async () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }

    if (!description) {
      toast({
        title: "Missing description",
        description: "Please enter a description",
        variant: "destructive",
      });
      return;
    }

    if (!selectedCategory && !suggestedCategory) {
      toast({
        title: "Missing category",
        description: "Please select a category",
        variant: "destructive",
      });
      return;
    }

    const finalCategory = selectedCategory || suggestedCategory;

    try {
      // Prepare data for API
      const saveData: QuickSaveItem = {
        amount: Number(amount),
        description,
        category: finalCategory?.name || "Other",
        date: new Date(),
      };

      // Simulated API call - in a real app this would save to the backend
      // await apiRequest("POST", "/api/expenses", saveData);
      
      // Just show success for now
      toast({
        title: "Expense saved",
        description: `$${amount} saved to ${finalCategory?.name}`,
      });
      
      // Reset form
      setAmount("");
      setDescription("");
      setSelectedCategory(null);
      
    } catch (error) {
      toast({
        title: "Failed to save",
        description: "Something went wrong, please try again",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <h3 className="font-bold text-lg mb-4">Quick Save</h3>
      
      <div className="space-y-4">
        {/* Amount input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500">$</span>
            </div>
            <Input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-8"
              placeholder="0.00"
            />
          </div>
        </div>
        
        {/* Description input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <Input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's this expense for?"
          />
        </div>
        
        {/* Category selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          
          {isLoading ? (
            <div className="grid grid-cols-4 gap-2 min-w-0">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-lg" />
              ))}
            </div>
          ) : (
            <>
              {/* Auto-suggested category if available */}
              {suggestedCategory && !selectedCategory && (
                <div className="bg-blue-50 p-2 rounded-lg mb-2 flex items-center">
                  <div className="flex-1">
                    <p className="text-sm text-blue-700">Suggested category:</p>
                    <p className="font-medium">{suggestedCategory.name}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedCategory(suggestedCategory)}
                  >
                    Use
                  </Button>
                </div>
              )}
              
              {/* Category grid */}
              <div className="grid grid-cols-4 gap-2 min-w-0">
                {categories.map((category) => (
                  <motion.button
                    key={category.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(category)}
                    className={`p-2 rounded-lg flex flex-col items-center justify-center h-20 ${
                      (selectedCategory?.id === category.id) 
                        ? "bg-blue-100 border-2 border-blue-500" 
                        : "bg-gray-50 border border-gray-200"
                    }`}
                  >
                    <div className="text-xl mb-1">
                      <i className={category.icon}></i>
                    </div>
                    <span className="text-xs font-medium">{category.name}</span>
                  </motion.button>
                ))}
              </div>
            </>
          )}
        </div>
        
        {/* Submit button */}
        <Button 
          className="w-full" 
          onClick={handleQuickSave}
        >
          Save Expense
        </Button>
      </div>
    </div>
  );
}