import LoginButton from '@/pages/loginPage/ui/LoginButton';
import { SOCIAL_LOGIN_REQUEST_PATHS } from '@/features/auth/model/constants';
import { redirectToSocialLogin } from '@/pages/loginPage/utils';
import AuthTitleCard from '@/pages/loginPage/ui/AuthTitleCard';
import GuestLoginButton from '@/pages/loginPage/ui/GuestLoginButton';

function LoginPage() {
  return (
    <main
      aria-label="login-page"
      className="mt-20 flex h-80 items-center justify-center bg-gray-50 px-4"
    >
      <div className="flex h-full w-full flex-col items-center">
        <h2 className="mb-2 text-center text-3xl font-extrabold text-gray-700">
          로그인 시 자동으로 대회에 참가됩니다
        </h2>
        <p className="mb-6 text-center text-base text-gray-500">
          로그인하면 곧바로 대회에 참여할 수 있어요.
        </p>
        <AuthTitleCard
          title="로그인하기"
          description="간편 로그인으로 바로 시작하세요."
        >
          <div className="flex w-80 flex-col items-center gap-2">
            {Object.values(SOCIAL_LOGIN_REQUEST_PATHS).map(({ path }) => (
              <LoginButton
                key={path}
                onClick={() => redirectToSocialLogin(path)}
              />
            ))}
          </div>
        </AuthTitleCard>
      </div>
    </main>
  );
}

export default LoginPage;
