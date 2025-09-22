import { ReactNode } from 'react';

interface LoadingSkeletonProps {
  children: ReactNode;
  isLoading: boolean;
  skeleton: ReactNode;
  className?: string;
}

export default function LoadingSkeleton({ 
  children, 
  isLoading, 
  skeleton, 
  className = "" 
}: LoadingSkeletonProps) {
  if (isLoading) {
    return <div className={className}>{skeleton}</div>;
  }
  
  return <>{children}</>;
}

// 자주 사용되는 스켈레톤 컴포넌트들
export const SkeletonCard = ({ className = "" }: { className?: string }) => (
  <div className={`bg-white rounded-2xl p-6 border border-gray-200 animate-pulse ${className}`}>
    <div className="h-6 bg-gray-200 rounded mb-4 w-1/3"></div>
    <div className="space-y-3">
      {[...Array(3)].map((_, index) => (
        <div key={index} className="h-4 bg-gray-200 rounded"></div>
      ))}
    </div>
  </div>
);

export const SkeletonList = ({ count = 5, className = "" }: { count?: number; className?: string }) => (
  <div className={`space-y-3 ${className}`}>
    {[...Array(count)].map((_, index) => (
      <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-200 rounded"></div>
            <div>
              <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-16"></div>
            </div>
          </div>
          <div className="text-right">
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-16"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
);
