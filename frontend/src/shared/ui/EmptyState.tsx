import { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export default function EmptyState({ 
  icon, 
  title, 
  description, 
  action, 
  className = "" 
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 text-gray-500 ${className}`}>
      {icon && <div className="text-4xl mb-4">{icon}</div>}
      <div className="text-lg font-medium mb-2">{title}</div>
      {description && <div className="text-sm mb-4">{description}</div>}
      {action && <div>{action}</div>}
    </div>
  );
}
