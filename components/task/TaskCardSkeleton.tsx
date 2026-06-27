import { Skeleton } from "@/components/ui/skeleton";

export function TaskCardSkeleton() {
  return (
    <div className="relative rounded-xl mb-3 overflow-hidden">
      <div className="relative flex items-start p-4 bg-card rounded-xl border border-border shadow-sm touch-pan-y">
        {/* Checkbox Skeleton */}
        <div className="pt-0.5 mr-3">
          <Skeleton className="w-5 h-5 rounded-sm" />
        </div>
        
        {/* Content Skeleton */}
        <div className="flex-1 min-w-0">
          <Skeleton className="h-5 w-3/4 mb-2" />
          <Skeleton className="h-4 w-1/2 mb-3" />
          
          <div className="flex items-center gap-3">
            {/* Date Skeleton */}
            <Skeleton className="h-4 w-20" />
            {/* Priority Skeleton */}
            <Skeleton className="h-5 w-12 rounded-full" />
          </div>
        </div>
        
        {/* More Actions Skeleton */}
        <div className="ml-2 pl-2">
          <Skeleton className="w-8 h-8 rounded-md" />
        </div>
      </div>
    </div>
  );
}
