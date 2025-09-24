import { ReactNode } from "react";

interface MyPageLayoutProps {
  children: ReactNode;
}

export default function MyPageLayout({ children }: MyPageLayoutProps) {

  return (
    <main aria-label="my-page" className="bg-background relative w-full h-[calc(100vh-4rem)]">
      <div className="h-full bg-gray-50 flex flex-col">
        <div className="flex flex-1">
          {children}
        </div>
      </div>
    </main>
  );
}
