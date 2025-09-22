import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { QueryBoundary } from "@/shared/ui/QueryBoundary";
import { SkeletonCard } from "@/shared/ui/LoadingSkeleton";
import ErrorFallback from "@/shared/ui/ErrorFallback";
import MyPageLayout from "../ui/MyPageLayout";
import MyPageSidebar from "../ui/MyPageSidebar";
import MyPageContent from "../ui/MyPageContent";
import { MyPageTabNavigation, MyPageTabContent } from "../ui/MyPageTabs";
import { ERROR_MESSAGES } from "@/features/myInvest/lib/constants";

type TabType = "자산" | "거래내역";

// URL 파라미터와 탭 타입 매핑
const TAB_PARAMS = {
  "assets": "자산" as TabType,
  "transactions": "거래내역" as TabType,
} as const;

const TAB_TO_PARAMS = {
  "자산": "assets",
  "거래내역": "transactions",
} as const;

function MyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // URL 파라미터에서 탭 상태 초기화
  const getInitialTab = (): TabType => {
    const tabParam = searchParams.get("tab");
    if (tabParam && tabParam in TAB_PARAMS) {
      return TAB_PARAMS[tabParam as keyof typeof TAB_PARAMS];
    }
    return "자산"; // 기본값
  };

  const [activeTab, setActiveTab] = useState<TabType>(getInitialTab);

  // URL 파라미터 변경 시 탭 상태 동기화
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && tabParam in TAB_PARAMS) {
      const newTab = TAB_PARAMS[tabParam as keyof typeof TAB_PARAMS];
      if (newTab !== activeTab) {
        setActiveTab(newTab);
      }
    }
  }, [searchParams, activeTab]);

  // 탭 변경 시 URL 파라미터 업데이트
  const handleTabChange = (newTab: TabType) => {
    setActiveTab(newTab);
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set("tab", TAB_TO_PARAMS[newTab]);
    setSearchParams(newSearchParams, { replace: true });
  };

  return (
    <QueryBoundary
      pendingFallback={<SkeletonCard />}
      errorFallback={(reset: () => void, error: unknown) => (
        <ErrorFallback
          error={error}
          reset={reset}
          title={ERROR_MESSAGES.DATA_LOAD_FAILED}
        />
      )}
    >
      <MyPageLayout>
        <MyPageSidebar>
          <MyPageTabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        </MyPageSidebar>
        <MyPageContent>
          <MyPageTabContent activeTab={activeTab} />
        </MyPageContent>
      </MyPageLayout>
    </QueryBoundary>
  );
}

export default MyPage;
