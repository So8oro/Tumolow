import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import { useRef, useState } from 'react';
import { useStockInitialCandle } from '@/entities/stock/model/hooks';
import { getStockInitialCandleResponse } from '@/entities/stock/model/response';

interface StockChartProps {
  stockCode: string;
}

const generateOHLCVData = (basePrice: number) => {
  const data = [];
  const volumeData = [];
  let currentPrice = basePrice;
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 6);

  for (let i = 0; i < 100; i++) {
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
  const stock = {
    stockCode,
    price: 101450,
    change: 13550,
    changeRate: 15.4,
    standard: 87900,
  };

  const { data: initialCandle } = useStockInitialCandle(stockCode);
  const out = initialCandle.Out as getStockInitialCandleResponse['Out'];
  const ohlc = [] as any;
  const volume = [] as any;
  // out.forEach((item: any) => {
  //   ohlc.push([item.baseTime, item.open, item.high, item.low, item.close]);
  //   volume.push([item.baseTime, item.volume]);
  // });

  console.log(ohlc, volume);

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
      {
        type: 'candlestick',
        name: stock?.stockCode,
        data: ohlc,
        yAxis: 0,
      },
      { type: 'column', name: '거래량', data: volume, yAxis: 1 },
    ],
  };

  const [timeframe, setTimeframe] = useState('1분');
  const timeframes = ['1분', '일', '주', '월', '년'];

  return (
    <div className="overflow-hidden rounded-lg" aria-label="주식 차트">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          {timeframes.map(tf => (
            <button
              key={tf}
              className={`rounded px-3 py-1 text-sm ${
                timeframe === tf
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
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
