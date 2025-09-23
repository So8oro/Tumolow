export interface RealtimeChartResponse {
	baseTime: number;
	criteria: {
		ranking: "amount" | "volume" | "gainers" | "losers";
	},
	count: number;
	Out: StockDetail[];
};

export interface StockDetail {
	stockCode: string;
	name?: string; // API에서 name이 없을 수 있으므로 선택적 필드로 변경
	price: number;
	high: number;
	low: number;
	open: number;
	standard: number;
	change: number;
	changeRate: number;
	volume: number;
	amount: number;
}