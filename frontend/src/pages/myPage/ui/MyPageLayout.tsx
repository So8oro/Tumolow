import { ReactNode } from "react";

interface MyPageLayoutProps {
  children: ReactNode;
}

export default function MyPageLayout({ children }: MyPageLayoutProps) {
  return (
    <main aria-label="my-page" className="bg-background relative w-full min-h-screen">
      <div className="h-screen bg-gray-50">
        <div className="flex h-full">
          {children}
        </div>
      </div>
    </main>
  );
}
