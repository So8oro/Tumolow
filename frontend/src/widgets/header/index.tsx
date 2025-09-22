import NavigationBar from '@/shared/ui/NavigationBar';
import GoToLoginButton from '@/features/auth/ui/GoToLoginButton';
import LogoLink from '@/widgets/header/ui/LogoLink';
import { useMe } from '@/features/auth/api/me';
import LoginButtonSkeleton from '@/widgets/header/ui/LoginButtonSkelton';
import UserMenu from '@/widgets/header/ui/UserMenu';
import { Suspense } from 'react';
import {
  StockSearchModal,
  SearchTriggerButton,
  useSearchTrigger,
} from '@/features/search';

function Header() {
  const { data: me, isLoading, error } = useMe();
  const { isSearchModalOpen, openSearchModal, closeSearchModal } =
    useSearchTrigger();

  return (
    <>
      <header className="text-text-white border-underline-gray flex min-h-16 items-center justify-between border-b px-32">
        <LogoLink />
        <NavigationBar />
        <div className="flex items-center gap-4">
          <SearchTriggerButton onClick={openSearchModal} />
          {isLoading ? (
            <LoginButtonSkeleton />
          ) : error ? (
            <GoToLoginButton />
          ) : me ? (
            <UserMenu user={me} />
          ) : (
            <GoToLoginButton />
          )}
        </div>
      </header>

      <Suspense fallback={<div>검색 로딩 중...</div>}>
        <StockSearchModal
          isOpen={isSearchModalOpen}
          onClose={closeSearchModal}
        />
      </Suspense>
    </>
  );
}

export default Header;
