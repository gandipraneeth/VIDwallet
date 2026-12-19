import { motion } from "framer-motion";

// Animation properties for all skeletons
const pulseAnimation = {
  opacity: [0.5, 0.8, 0.5]
};

const pulseTransition = {
  repeat: Infinity,
  duration: 1.5
};

export function TransactionSkeleton() {
  return (
    <div className="p-4 border border-gray-100 rounded-lg mb-3 bg-white">
      <div className="flex items-center">
        <motion.div 
          className="w-10 h-10 rounded-full bg-gray-200" 
          animate={pulseAnimation}
          transition={pulseTransition}
        />
        
        <div className="ml-3 flex-1">
          <motion.div 
            className="h-4 w-24 bg-gray-200 rounded mb-2" 
            animate={pulseAnimation}
            transition={pulseTransition}
          />
          <motion.div 
            className="h-3 w-32 bg-gray-200 rounded" 
            animate={pulseAnimation}
            transition={{ ...pulseTransition, delay: 0.2 }}
          />
        </div>
        
        <motion.div 
          className="w-16 h-6 bg-gray-200 rounded" 
          animate={pulseAnimation}
          transition={{ ...pulseTransition, delay: 0.4 }}
        />
      </div>
    </div>
  );
}

export function BalanceSkeleton() {
  return (
    <div className="p-4 rounded-lg bg-gray-50">
      <motion.div 
        className="h-5 w-32 bg-gray-200 rounded mb-3" 
        animate={pulseAnimation}
        transition={pulseTransition}
      />
      
      <motion.div 
        className="h-8 w-48 bg-gray-200 rounded mb-4" 
        animate={pulseAnimation}
        transition={{ ...pulseTransition, delay: 0.2 }}
      />
      
      <div className="flex space-x-3">
        <motion.div 
          className="h-10 w-24 rounded bg-gray-200" 
          animate={pulseAnimation}
          transition={{ ...pulseTransition, delay: 0.3 }}
        />
        <motion.div 
          className="h-10 w-24 rounded bg-gray-200" 
          animate={pulseAnimation}
          transition={{ ...pulseTransition, delay: 0.4 }}
        />
      </div>
    </div>
  );
}

export function ContactSkeleton() {
  return (
    <div className="flex items-center p-3 bg-white rounded-xl shadow-sm border border-gray-100 mb-3">
      <motion.div 
        className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0"
        animate={pulseAnimation}
        transition={pulseTransition}
      />
      
      <div className="ml-3 flex-1">
        <motion.div 
          className="h-4 w-24 bg-gray-200 rounded mb-2"
          animate={pulseAnimation}
          transition={pulseTransition}
        />
        <motion.div 
          className="h-3 w-32 bg-gray-200 rounded"
          animate={pulseAnimation}
          transition={{ ...pulseTransition, delay: 0.2 }}
        />
      </div>
      
      <motion.div 
        className="w-10 h-10 rounded-full bg-gray-200"
        animate={pulseAnimation}
        transition={{ ...pulseTransition, delay: 0.3 }}
      />
    </div>
  );
}

export function DailyRewardsSkeleton() {
  return (
    <div className="p-4 rounded-lg bg-white border border-gray-100 mb-4">
      <motion.div 
        className="h-6 w-32 bg-gray-200 rounded mb-4"
        animate={pulseAnimation}
        transition={pulseTransition}
      />
      
      <div className="grid grid-cols-7 gap-2 mb-4">
        {Array(7).fill(0).map((_, i) => (
          <motion.div 
            key={i}
            className="aspect-square rounded-full bg-gray-200"
            animate={pulseAnimation}
            transition={{ ...pulseTransition, delay: 0.1 * i }}
          />
        ))}
      </div>
      
      <motion.div 
        className="h-10 w-full bg-gray-200 rounded-lg mt-2"
        animate={pulseAnimation}
        transition={{ ...pulseTransition, delay: 0.3 }}
      />
    </div>
  );
}

export function RoundUpSavingsSkeleton() {
  return (
    <div className="p-4 rounded-lg bg-white border border-gray-100 mb-4">
      <motion.div 
        className="h-6 w-40 bg-gray-200 rounded mb-3"
        animate={pulseAnimation}
        transition={pulseTransition}
      />
      
      <div className="flex justify-between mb-4">
        <motion.div 
          className="h-8 w-24 bg-gray-200 rounded"
          animate={pulseAnimation}
          transition={pulseTransition}
        />
        <motion.div 
          className="h-8 w-20 bg-gray-200 rounded"
          animate={pulseAnimation}
          transition={{ ...pulseTransition, delay: 0.2 }}
        />
      </div>
      
      <motion.div 
        className="h-4 w-full bg-gray-200 rounded-full mb-6"
        animate={pulseAnimation}
        transition={{ ...pulseTransition, delay: 0.3 }}
      />
      
      <div className="space-y-3">
        {Array(3).fill(0).map((_, i) => (
          <div key={i} className="flex items-center justify-between">
            <motion.div 
              className="h-4 w-32 bg-gray-200 rounded"
              animate={pulseAnimation}
              transition={{ ...pulseTransition, delay: 0.1 * i }}
            />
            <motion.div 
              className="h-4 w-16 bg-gray-200 rounded"
              animate={pulseAnimation}
              transition={{ ...pulseTransition, delay: 0.1 * i + 0.2 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// PreloadManager for smart loading and preloading
export function PreloadManager() {
  // This component will utilize the Intersection Observer API 
  // to preload components as the user scrolls near them
  return null; // This is a non-visual component, implementation to be expanded
}