import { useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import TabNavigation from "@/shared/ui/TabNavigation";
import { AssetsTab, TransactionsTab } from "@/features/myInvest";
import { QUERY_KEYS } from "@/features/myInvest/lib/constants";

type TabType = "자산" | "거래내역";

const TABS = [
  { name: "자산", active: true },
  { name: "거래내역", active: false },
];

export function MyPageTabNavigation({ activeTab, onTabChange }: { activeTab: TabType; onTabChange: (tab: TabType) => void }) {
  const queryClient = useQueryClient();

  const handleTabChange = useCallback((tabName: string) => {
    const newTab = tabName as TabType;
    onTabChange(newTab);
    
    if (newTab === "자산") {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.HOLDINGS });
    }
  }, [onTabChange, queryClient]);

  return (
    <TabNavigation 
      tabs={TABS} 
      activeTab={activeTab} 
      onTabChange={handleTabChange} 
    />
  );
}

export function MyPageTabContent({ activeTab }: { activeTab: TabType }) {
  const renderContent = useCallback(() => {
    switch (activeTab) {
      case "자산":
        return <AssetsTab />;
      case "거래내역":
        return <TransactionsTab />;
      default:
        return <AssetsTab />;
    }
  }, [activeTab]);

  return <>{renderContent()}</>;
}

export default function MyPageTabs() {
  const [activeTab, setActiveTab] = useState<TabType>("자산");

  return (
    <>
      <MyPageTabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      <MyPageTabContent activeTab={activeTab} />
    </>
  );
}
