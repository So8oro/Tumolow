import MyPageWidget from '@/widgets/mypage';

function MyPage() {
  return (
    <main
      aria-label="my-page"
      className="bg-background relative w-full min-h-screen"
    >
      <MyPageWidget />
    </main>
  );
}

export default MyPage;
