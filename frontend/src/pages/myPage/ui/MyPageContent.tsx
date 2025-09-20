import { ReactNode } from "react";

interface MyPageContentProps {
  children: ReactNode;
}

export default function MyPageContent({ children }: MyPageContentProps) {
  return (
    <div className="flex-1 px-8 py-6 pr-24 sm:pr-28 lg:pr-32 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        {children}
      </div>
    </div>
  );
}
