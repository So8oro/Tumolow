interface SkeletonLoaderProps {
  className?: string;
  children?: React.ReactNode;
}

function SkeletonLoader({ className = "", children }: SkeletonLoaderProps) {
  return (
    <div className={`animate-pulse ${className}`}>
      {children}
    </div>
  );
}

export default SkeletonLoader;
