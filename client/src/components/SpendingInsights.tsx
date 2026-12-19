import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HapticButton } from "./HapticButton";

// Time period for spending analysis
type TimePeriod = 'weekly' | 'monthly' | 'yearly';

// Since we couldn't install chart.js, we'll create a custom chart implementation
function SimpleBarChart({ 
  data, 
  labels,
  height = 200,
  barColor = "#4f46e5"
}: {
  data: number[];
  labels: string[];
  height?: number;
  barColor?: string;
}) {
  const maxValue = Math.max(...data);
  
  return (
    <div style={{ height: `${height}px` }} className="w-full">
      <div className="flex items-end h-full gap-1 min-w-0">
        {data.map((value, index) => {
          const percentage = (value / maxValue) * 100;
          
          return (
            <div key={index} className="flex-1 min-w-0 h-full flex flex-col items-center justify-end">
              <div className="flex-1 w-full flex items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${percentage}%` }}
                  transition={{ duration: 0.7, type: "spring", damping: 25 }}
                  className="w-full rounded-t-md"
                  style={{ backgroundColor: barColor, minWidth: '8px' }}
                />
              </div>
              <div className="text-xs mt-1 text-gray-500 w-full text-center truncate">
                {labels[index]}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Pie chart implementation using CSS
function SimplePieChart({ 
  data, 
  labels,
  colors = ["#ef4444", "#3b82f6", "#eab308", "#10b981"]
}: {
  data: number[];
  labels: string[];
  colors?: string[];
}) {
  const total = data.reduce((sum, value) => sum + value, 0);
  
  // Calculate the percentage and cumulative percentage for each segment
  const segments = data.map((value, index) => {
    const percentage = (value / total) * 100;
    return { value, percentage, color: colors[index % colors.length] };
  });
  
  let cumulativePercentage = 0;
  const cssSegments = segments.map((segment) => {
    const start = cumulativePercentage;
    cumulativePercentage += segment.percentage;
    return {
      ...segment,
      start,
      end: cumulativePercentage
    };
  });
  
  // Generate conic-gradient CSS
  const generateConicGradient = () => {
    return `conic-gradient(${cssSegments.map(segment => 
      `${segment.color} ${segment.start}% ${segment.end}%`
    ).join(', ')})`;
  };
  
  return (
    <div className="flex flex-col items-center">
      <motion.div
        initial={{ rotate: -90 }}
        animate={{ rotate: 0 }}
        transition={{ duration: 0.7, type: "spring", damping: 15 }}
        className="w-32 h-32 rounded-full"
        style={{ background: generateConicGradient() }}
      />
      
      <div className="mt-4 grid grid-cols-2 gap-2 w-full">
        {labels.map((label, index) => (
          <div key={index} className="flex items-center">
            <div 
              className="w-3 h-3 rounded-sm mr-1"
              style={{ backgroundColor: colors[index % colors.length] }}
            />
            <span className="text-xs">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpendingInsights() {
  const [activeTab, setActiveTab] = useState<TimePeriod>('monthly');
  
  // Mock data - in a real app, this would come from API
  const getChartData = () => {
    switch (activeTab) {
      case 'weekly':
        return {
          barData: [65, 59, 80, 81, 56, 55, 40],
          barLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          pieData: [30, 20, 25, 25],
          pieLabels: ['Food', 'Transport', 'Shopping', 'Bills'],
          trendData: [300, 420]
        };
      case 'monthly':
        return {
          barData: [300, 250, 320, 280],
          barLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          pieData: [35, 15, 30, 20],
          pieLabels: ['Food', 'Transport', 'Shopping', 'Bills'],
          trendData: [1100, 1300]
        };
      case 'yearly':
        return {
          barData: [1200, 1100, 1300, 1150, 1400, 1300, 1200, 1250, 1300, 1200, 1100, 1000],
          barLabels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          pieData: [40, 15, 25, 20],
          pieLabels: ['Food', 'Transport', 'Shopping', 'Bills'],
          trendData: [12500, 14500]
        };
    }
  };
  
  const chartData = getChartData();
  
  return (
    <div className="p-4 bg-white text-gray-900 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold mb-3">Spending Insights</h2>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {(['weekly', 'monthly', 'yearly'] as const).map(tab => (
          <HapticButton
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 min-h-11 rounded-full ${
              activeTab === tab 
                ? 'bg-primary-100 text-primary-600' 
                : 'bg-gray-100 text-gray-600'
            }`}
            intensity="light"
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </HapticButton>
        ))}
      </div>
      
      <div className="bg-white rounded-lg mb-4">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-2"
        >
          <p className="text-sm text-gray-500 mb-1">Spending Overview</p>
          <SimpleBarChart data={chartData.barData} labels={chartData.barLabels} />
        </motion.div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
          <h3 className="font-medium mb-2 text-center">Top Categories</h3>
          <SimplePieChart 
            data={chartData.pieData} 
            labels={chartData.pieLabels}
          />
        </div>
        
        <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
          <h3 className="font-medium mb-2">Spending Trend</h3>
          <div className="flex items-end h-32 mt-4 space-x-4 justify-center">
            <div className="flex flex-col items-center h-full justify-end">
              <p className="text-xs mb-1 text-gray-500">Previous</p>
              <div className="flex-1 w-full flex items-end justify-center">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(chartData.trendData[0] / Math.max(...chartData.trendData)) * 100}%` }}
                  transition={{ duration: 0.7, type: "spring", damping: 25 }}
                  className="w-12 sm:w-16 bg-blue-400 rounded-t-md"
                />
              </div>
              <p className="text-xs mt-1">${chartData.trendData[0]}</p>
            </div>
            
            <div className="flex flex-col items-center h-full justify-end">
              <p className="text-xs mb-1 text-gray-500">Current</p>
              <div className="flex-1 w-full flex items-end justify-center">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(chartData.trendData[1] / Math.max(...chartData.trendData)) * 100}%` }}
                  transition={{ duration: 0.7, type: "spring", damping: 25 }}
                  className="w-12 sm:w-16 bg-purple-400 rounded-t-md"
                />
              </div>
              <p className="text-xs mt-1">${chartData.trendData[1]}</p>
            </div>
          </div>
          
          <p className={`text-sm ${chartData.trendData[1] > chartData.trendData[0] ? 'text-red-500' : 'text-green-500'} mt-2 text-center`}>
            <i className={`${chartData.trendData[1] > chartData.trendData[0] ? 'ri-arrow-up-line' : 'ri-arrow-down-line'} mr-1`}></i>
            {Math.abs(Math.round((chartData.trendData[1] - chartData.trendData[0]) / chartData.trendData[0] * 100))}% 
            {chartData.trendData[1] > chartData.trendData[0] ? ' increase' : ' decrease'}
          </p>
        </div>
      </div>
    </div>
  );
}