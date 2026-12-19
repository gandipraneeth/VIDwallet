import { Skeleton } from "./skeleton";

export function HomeScreenSkeleton() {
  return (
    <div className="p-4 space-y-4 w-full">
      {/* Header skeleton */}
      <div className="flex justify-between items-center mb-6">
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>
      
      {/* Balance card skeleton */}
      <Skeleton className="h-40 w-full rounded-xl mb-6" />
      
      {/* Quick actions skeleton */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex flex-col items-center">
            <Skeleton className="h-12 w-12 rounded-full mb-2" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
      
      {/* Recent transactions skeleton */}
      <div className="space-y-1 mb-4">
        <Skeleton className="h-6 w-40 mb-2" />
        
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex justify-between items-center p-3 border-b">
            <div className="flex items-center">
              <Skeleton className="h-10 w-10 rounded-full mr-3" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-5 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProfileScreenSkeleton() {
  return (
    <div className="p-4 space-y-4 w-full">
      {/* Header skeleton */}
      <Skeleton className="h-12 w-full mb-6" />
      
      {/* Profile card skeleton */}
      <div className="flex flex-col items-center mb-6">
        <Skeleton className="h-20 w-20 rounded-full mb-3" />
        <Skeleton className="h-6 w-40 mb-1" />
        <Skeleton className="h-4 w-32 mb-3" />
        <Skeleton className="h-8 w-32" />
      </div>
      
      {/* Settings sections skeleton */}
      {[...Array(4)].map((_, i) => (
        <div key={i} className="space-y-2 mb-6">
          <Skeleton className="h-5 w-24 mb-2" />
          
          {[...Array(3)].map((_, j) => (
            <div key={j} className="flex justify-between items-center py-3 border-b">
              <div className="flex items-center">
                <Skeleton className="h-8 w-8 rounded mr-3" />
                <div>
                  <Skeleton className="h-4 w-32 mb-1" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-6 w-6" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function MerchantsScreenSkeleton() {
  return (
    <div className="p-4 space-y-4 w-full">
      {/* Header skeleton */}
      <Skeleton className="h-12 w-full mb-6" />
      
      {/* Search bar skeleton */}
      <Skeleton className="h-10 w-full mb-6" />
      
      {/* Categories skeleton */}
      <div className="flex space-x-2 overflow-x-auto mb-6">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-8 w-20 flex-shrink-0" />
        ))}
      </div>
      
      {/* Merchants list skeleton */}
      <div className="grid grid-cols-2 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-full" />
            <div className="flex justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EnhancedFeaturesScreenSkeleton() {
  return (
    <div className="p-4 space-y-4 w-full">
      {/* Header skeleton */}
      <Skeleton className="h-16 w-full mb-6" />
      
      {/* Tabs skeleton */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
      
      {/* Content card skeleton */}
      <Skeleton className="h-40 w-full rounded-xl mb-6" />
      
      {/* Feature content skeleton */}
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-24 w-full rounded-lg" />
            <div className="flex space-x-2">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TransactionsScreenSkeleton() {
  return (
    <div className="p-4 space-y-4 w-full">
      {/* Header skeleton */}
      <Skeleton className="h-12 w-full mb-6" />
      
      {/* Search and filter skeleton */}
      <div className="flex space-x-2 mb-6">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-16" />
      </div>
      
      {/* Filter chips skeleton */}
      <div className="flex space-x-2 overflow-x-auto mb-6">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-8 w-20 flex-shrink-0" />
        ))}
      </div>
      
      {/* Transactions list skeleton */}
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex justify-between items-center p-3 border-b">
            <div className="flex items-center">
              <Skeleton className="h-10 w-10 rounded-full mr-3" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <div className="text-right">
              <Skeleton className="h-5 w-16 mb-1" />
              <Skeleton className="h-4 w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}