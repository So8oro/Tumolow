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
	name: string;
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