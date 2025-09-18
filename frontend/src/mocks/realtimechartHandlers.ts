import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { RealtimeChartResponse } from '@/widgets/realtimechart/model/realtimechartTypes';
import { stockData } from '@/widgets/realtimechart/model/stockdata';

export const realtimechartHandlers = [
	// 실시간 차트 조회 
	http.get(`${BASE_URL}/api/stocks/ranking`, async ({ request }) => {
		// 1초 대기 후 응답
		await new Promise(resolve => setTimeout(resolve, 1000));
		
		const url = new URL(request.url);
		const sortBy = url.searchParams.get('sortBy') || '거래대금';

		// 실시간 데이터 시뮬레이션 - 매번 다른 값 생성
		const generateRandomData = () => {
			return stockData.Out.map(stock => ({
				...stock,
				price: Math.floor(stock.price * (0.95 + Math.random() * 0.1)), // ±5% 변동
				changeRate: Number((stock.changeRate + (Math.random() - 0.5) * 2).toFixed(2)), // ±1% 변동
				volume: Math.floor(stock.volume * (0.8 + Math.random() * 0.4)), // ±20% 변동
				amount: 0, // 계산으로 업데이트
			})).map(stock => ({
				...stock,
				amount: stock.price * stock.volume, // 거래대금 재계산
			}));
		};

		const dynamicData = generateRandomData();

		// 더미이므로 정렬
		const sortedData = [...dynamicData].sort((a, b) => {
			if (sortBy === '거래대금') {
				return b.amount - a.amount;
			} else if (sortBy === '거래량') {
				return b.volume - a.volume;
			} else if (sortBy === '급상승') {
				return b.changeRate - a.changeRate;
			} else if (sortBy === '급하락') {
				return a.changeRate - b.changeRate;
			}
			return 0;
		});
		
		const sortMap = {
			거래대금: 'amount',
			거래량: 'volume',
			급상승: 'gainers',
			급하락: 'losers',
		};

		return HttpResponse.json<RealtimeChartResponse>({
			baseTime: Date.now(),
			criteria: {
				ranking: sortMap[sortBy as keyof typeof sortMap] as "amount" | "volume" | "gainers" | "losers",
				stockCode_count: dynamicData.length,
			},
			count: dynamicData.length,
			Out: sortedData,
		});
	}),
];
