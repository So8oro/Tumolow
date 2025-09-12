import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import { useRef } from 'react';

interface StockChartProps {
  stockCode: string;
}

const getStockData = (stockId: string) => {
  const stockData: Record<string, any> = {
    '1': {
      name: '로보틱스',
      code: '108490',
      price: 101450,
      change: 13550,
      changePercent: 15.4,
      icon: '🤖',
    },
    '2': {
      name: '이차전지니어링',
      code: '123456',
      price: 7720,
      change: 320,
      changePercent: 4.3,
      icon: '🔋',
    },
    '3': {
      name: '한화오션',
      code: '789012',
      price: 122800,
      change: 6300,
      changePercent: 5.4,
      icon: '🚢',
    },
    '4': {
      name: '현대로템',
      code: '345678',
      price: 198600,
      change: 6500,
      changePercent: 3.4,
      icon: '🚊',
    },
    '5': {
      name: '화일약품',
      code: '901234',
      price: 1163,
      change: 53,
      changePercent: 4.8,
      icon: '💊',
    },
    '6': {
      name: '두산에너빌리티',
      code: '567890',
      price: 60300,
      change: 650,
      changePercent: 1.1,
      icon: '⚡',
    },
    '7': {
      name: 'HJ중공업',
      code: '234567',
      price: 21000,
      change: -240,
      changePercent: -1.1,
      icon: '🏭',
    },
    '8': {
      name: '에이피알',
      code: '890123',
      price: 221500,
      change: -3800,
      changePercent: -1.7,
      icon: '📱',
    },
    '9': {
      name: '세진중공업',
      code: '456789',
      price: 18160,
      change: 2300,
      changePercent: 14.5,
      icon: '🔧',
    },
  };
  return stockData[stockId] || stockData['1'];
};

const generateOHLCVData = (basePrice: number) => {
  const data = [];
  const volumeData = [];
  let currentPrice = basePrice;
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 6);

  for (let i = 0; i < 120; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);

    const open = currentPrice;
    const change = (Math.random() - 0.5) * currentPrice * 0.05;
    const high = open + Math.abs(change) + Math.random() * currentPrice * 0.02;
    const low = open - Math.abs(change) - Math.random() * currentPrice * 0.02;
    const close = open + change;

    currentPrice = close;

    data.push([
      date.getTime(),
      Math.round(open),
      Math.round(high),
      Math.round(low),
      Math.round(close),
    ]);
    volumeData.push([
      date.getTime(),
      Math.floor(Math.random() * 5000000 + 1000000),
    ]);
  }

  return { ohlc: data, volume: volumeData };
};

function StockChart({ stockCode }: StockChartProps) {
  const chartRef = useRef<HighchartsReact.RefObject>(null);
  const stock = getStockData(stockCode);
  const chartData = generateOHLCVData(stock.price);

  const chartOptions = {
    chart: {
      backgroundColor: 'transparent',
      style: { fontFamily: 'inherit' },
      height: 400,
    },
    rangeSelector: { enabled: false },
    navigator: { enabled: false },
    scrollbar: { enabled: false },
    credits: { enabled: false },
    title: { text: null },
    xAxis: {
      type: 'datetime',
      lineColor: '#e5e7eb',
      tickColor: '#e5e7eb',
      labels: { style: { color: '#6b7280' } },
      gridLineColor: '#f3f4f6',
    },
    yAxis: [
      {
        labels: { align: 'right', x: -3, style: { color: '#6b7280' } },
        title: { text: null },
        height: '70%',
        lineWidth: 1,
        lineColor: '#e5e7eb',
        gridLineColor: '#f3f4f6',
      },
      {
        labels: { align: 'right', x: -3, style: { color: '#6b7280' } },
        title: { text: null },
        top: '75%',
        height: '25%',
        offset: 0,
        lineWidth: 1,
        lineColor: '#e5e7eb',
        gridLineColor: '#f3f4f6',
      },
    ],
    tooltip: {
      backgroundColor: '#ffffff',
      borderColor: '#e5e7eb',
      style: { color: '#111827' },
      split: true,
    },
    plotOptions: {
      candlestick: {
        upColor: '#ef4444',
        color: '#3b82f6',
        upLineColor: '#ef4444',
        lineColor: '#3b82f6',
      },
      column: { color: '#6b7280' },
    },
    series: [
      { type: 'candlestick', name: stock.name, data: chartData.ohlc, yAxis: 0 },
      { type: 'column', name: '거래량', data: chartData.volume, yAxis: 1 },
    ],
  };

  return (
    <div className="overflow-hidden rounded-lg" aria-label="주식 차트">
      <HighchartsReact
        highcharts={Highcharts}
        constructorType={'stockChart'}
        options={chartOptions as any}
        ref={chartRef}
      />
    </div>
  );
}

export default StockChart;
