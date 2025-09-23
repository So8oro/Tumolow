import { useNavigate } from 'react-router-dom';

function ContestBanner() {
  const navigate = useNavigate();

  const handleBannerClick = () => {
    navigate('/competition');
  };

  return (
    <div className="w-full lg:w-1/4 h-[calc(100vh-112px)] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 min-w-0">
      <img 
        src="/banner.png"
        alt="모의투자대회 배너"
        className="w-full h-full object-fill"
        onClick={handleBannerClick}
      />
    </div>
  );
}

export default ContestBanner;
