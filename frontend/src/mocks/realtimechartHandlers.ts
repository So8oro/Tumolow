import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { RealtimeChartResponse, StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';
import { masterFile } from '@/entities/stock/model/masterFile';

export const realtimechartHandlers = [
	// 실시간 차트 조회 
	http.get(`${BASE_URL}/api/stocks/ranking`, async ({ request }) => {
		// 1초 대기 후 응답
		await new Promise(resolve => setTimeout(resolve, 1000));
		
		const url = new URL(request.url);
		const sortBy = url.searchParams.get('sortBy') || 'gainers';

		// 마스터파일을 기반으로 실시간 데이터 시뮬레이션 - 실시간 변동 포함
		const generateRealtimeData = (): StockDetail[] => {
			return masterFile.map((stock: { stockCode: string; companyName: string }, index: number) => {
				// 종목코드를 기반으로 시드값 생성하여 기본 데이터 보장
				const seed = stock.stockCode.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
				const baseRandom = (seed * 9301 + 49297) % 233280 / 233280; // 기본 시드 기반 랜덤
				
				// 시간 기반 변동 추가 (실시간 효과)
				const timeVariation = Math.sin(Date.now() / 10000 + seed) * 0.1; // 시간에 따른 변동
				const randomVariation = (Math.random() - 0.5) * 0.05; // 추가 랜덤 변동
				const totalVariation = baseRandom + timeVariation + randomVariation;
				
				// 기본 가격 범위 설정 (종목별로 다른 범위) - 7자리 가격 포함
				const basePrice = 10000 + (index * 1000) + Math.floor(baseRandom * 900000);
				const change = Math.floor((totalVariation - 0.5) * basePrice * 0.1); // ±5% 변동
				const price = Math.max(1000, basePrice + change); // 최소 가격 보장
				const changeRate = Number(((change / (basePrice - change)) * 100).toFixed(2));
				
				return {
					stockCode: stock.stockCode,
					// name 필드 제거 - API에서 제공하지 않음
					price: price,
					high: price + Math.floor(Math.abs(totalVariation) * 1000),
					low: Math.max(1000, price - Math.floor(Math.abs(totalVariation) * 1000)),
					open: basePrice,
					standard: basePrice - change,
					change: change,
					changeRate: changeRate,
					volume: Math.floor(Math.abs(totalVariation) * 10000000) + 100000,
					amount: 0, // 계산으로 업데이트
				};
			}).map((stock: StockDetail) => ({
				...stock,
				amount: stock.price * stock.volume, // 거래대금 계산
			}));
		};

		const dynamicData = generateRealtimeData();

		// 더미이므로 정렬
		const sortedData = [...dynamicData].sort((a, b) => {
			if (sortBy === 'amount') {
				return b.amount - a.amount;
			} else if (sortBy === 'volume') {
				return b.volume - a.volume;
			} else if (sortBy === 'gainers') {
				return b.changeRate - a.changeRate;
			} else if (sortBy === 'losers') {
				return a.changeRate - b.changeRate;
			}
			return 0;
		});
		
		const sortMap = {
			amount: 'amount',
			volume: 'volume',
			gainers: 'gainers',
			losers: 'losers',
		};

		return HttpResponse.json<RealtimeChartResponse>({
			baseTime: Date.now(),
			criteria: {
				ranking: sortMap[sortBy as keyof typeof sortMap] as "amount" | "volume" | "gainers" | "losers",
			},
			count: masterFile.length,
			Out: sortedData,
		});
	}),
];
