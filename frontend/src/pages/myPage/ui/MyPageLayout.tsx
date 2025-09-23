import { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { useWithdraw } from "@/features/auth/api/useWithdraw";

interface MyPageLayoutProps {
  children: ReactNode;
}

export default function MyPageLayout({ children }: MyPageLayoutProps) {
  const { mutate: withdraw, isPending } = useWithdraw();

  const handleWithdraw = () => {
    if (window.confirm('정말로 회원탈퇴를 하시겠습니까?\n탈퇴 후에는 모든 데이터가 삭제되며 복구할 수 없습니다.')) {
      withdraw();
    }
  };

  return (
    <main aria-label="my-page" className="bg-background relative w-full h-[calc(100vh-4rem)]">
      <div className="h-full bg-gray-50 flex flex-col">
        <div className="flex flex-1">
          {children}
        </div>
        <div className="bg-white border-t border-gray-200 px-6 py-4">
          <button
            onClick={handleWithdraw}
            disabled={isPending}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LogOut className="w-4 h-4" />
            {isPending ? '처리중...' : '회원탈퇴'}
          </button>
        </div>
      </div>
    </main>
  );
}
