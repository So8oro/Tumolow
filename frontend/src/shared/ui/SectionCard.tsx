import { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  children: ReactNode;
  className?: string;
  titleClassName?: string;
  headerAction?: ReactNode;
}

export default function SectionCard({ 
  title, 
  children, 
  className = "",
  titleClassName = "",
  headerAction
}: SectionCardProps) {
  return (
    <div className={`bg-white rounded-2xl p-6 border border-gray-200 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={`text-lg font-bold text-gray-900 ${titleClassName}`}>
          {title}
        </h2>
        {headerAction && <div>{headerAction}</div>}
      </div>
      {children}
    </div>
  );
}