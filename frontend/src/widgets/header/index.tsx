import NavigationBar from '@/shared/ui/NavigationBar';
import GoToLoginButton from '@/features/auth/ui/GoToLoginButton';
import LogoLink from '@/widgets/header/ui/LogoLink';
import UserMenu from '@/widgets/header/ui/UserMenu';
import { Suspense } from 'react';
import {
  StockSearchModal,
  SearchTriggerButton,
  useSearchTrigger,
} from '@/features/search';

function Header() {
  const { isSearchModalOpen, openSearchModal, closeSearchModal } =
    useSearchTrigger();

  return (
    <>
      <header className="text-text-white border-underline-gray flex min-h-16 items-center justify-between border-b px-32">
        <LogoLink />
        <NavigationBar />
        <div className="flex items-center gap-4">
          <SearchTriggerButton onClick={openSearchModal} />
          <Suspense fallback={<GoToLoginButton />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>

      <Suspense fallback={null}>
        <StockSearchModal
          isOpen={isSearchModalOpen}
          onClose={closeSearchModal}
        />
      </Suspense>
    </>
  );
}

export default Header;
