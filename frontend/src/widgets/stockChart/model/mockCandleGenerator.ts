type IntervalInput =
  | 'day'
  | 'week'
  | 'month'
  | '1min'
  | '5min'
  | '15min'
  | '30min'
  | '60min';

type IntervalResolved =
  | { kind: '1min'; minutes: 1; stepMs: number }
  | { kind: '5min'; minutes: 5; stepMs: number }
  | { kind: '15min'; minutes: 15; stepMs: number }
  | { kind: '30min'; minutes: 30; stepMs: number }
  | { kind: '60min'; minutes: 60; stepMs: number }
  | { kind: 'day'; stepMs: number }
  | { kind: 'week'; stepMs: number }
  | { kind: 'month'; stepMs: number };

export interface CandleOut {
  baseTime: number;
  stockCode: string;
  volume: number;
  low: number;
  open: number;
  close: number;
  high: number;
}

export interface BuildMockParams {
  stockCode: string;
  interval?: IntervalInput;
  from?: number;
  to?: number;
  count?: number;
  basePrice?: number;
}

export interface BuildMockResponse {
  Out: CandleOut[];
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function resolveInterval(input?: IntervalInput): IntervalResolved {
  console.log('resolveInterval 호출:', { input });

  if (!input) return { kind: '1min', minutes: 1, stepMs: 60_000 };

  if (input === '1min') return { kind: '1min', minutes: 1, stepMs: 60_000 };
  if (input === '5min') return { kind: '5min', minutes: 5, stepMs: 5 * 60_000 };
  if (input === '15min')
    return { kind: '15min', minutes: 15, stepMs: 15 * 60_000 };
  if (input === '30min')
    return { kind: '30min', minutes: 30, stepMs: 30 * 60_000 };
  if (input === '60min')
    return { kind: '60min', minutes: 60, stepMs: 60 * 60_000 };

  if (input === 'day') return { kind: 'day', stepMs: 24 * 60 * 60_000 };
  if (input === 'week') return { kind: 'week', stepMs: 7 * 24 * 60 * 60_000 };
  if (input === 'month')
    return { kind: 'month', stepMs: 30 * 24 * 60 * 60_000 };
  return { kind: '1min', minutes: 1, stepMs: 60_000 };
}

function alignToIntervalEnd(tsMs: number, iv: IntervalResolved): number {
  if (iv.kind.includes('min')) {
    const step = iv.stepMs;
    return Math.floor(tsMs / step) * step;
  }
  if (iv.kind === 'day') {
    const d = new Date(tsMs);
    d.setUTCHours(0, 0, 0, 0);
    return d.getTime();
  }
  if (iv.kind === 'week') {
    const d = new Date(tsMs);
    const day = d.getUTCDay();
    const diffToMon = (day + 6) % 7;
    d.setUTCDate(d.getUTCDate() - diffToMon);
    d.setUTCHours(0, 0, 0, 0);
    return d.getTime();
  }
  const d = new Date(tsMs);
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d.getTime();
}

function addStep(tsMs: number, iv: IntervalResolved): number {
  if (iv.kind.includes('min') || iv.kind === 'day' || iv.kind === 'week') {
    return tsMs + iv.stepMs;
  }

  const d = new Date(tsMs);
  d.setUTCMonth(d.getUTCMonth() + 1);
  return d.getTime();
}

function subStep(tsMs: number, iv: IntervalResolved): number {
  if (iv.kind.includes('min') || iv.kind === 'day' || iv.kind === 'week') {
    return tsMs - iv.stepMs;
  }

  const d = new Date(tsMs);
  d.setUTCMonth(d.getUTCMonth() - 1);
  return d.getTime();
}

function genBar(
  rnd: () => number,
  prevClose: number,
): { open: number; high: number; low: number; close: number; volume: number } {
  const open = prevClose;
  const drift = (rnd() - 0.5) * 0.01 * prevClose;
  const spike = Math.abs((rnd() - 0.5) * 0.008 * prevClose);
  const close = Math.max(1, Math.round(open + drift));
  const high = Math.max(close, Math.round(open + Math.abs(drift) + spike));
  const low = Math.min(close, Math.round(open - Math.abs(drift) - spike));
  const volumeBase = 1_000_000;
  const volume = Math.round(
    volumeBase *
      (0.6 + rnd() * 1.2) *
      (1 + Math.abs(drift) / (0.003 * prevClose)),
  );

  return { open, high, low, close, volume };
}

export function buildMockCandles(params: BuildMockParams): BuildMockResponse {
  const { stockCode, interval, from, to, count = 30, basePrice } = params;

  console.log('buildMockCandles 호출:', {
    stockCode,
    interval,
    from,
    to,
    count,
  });

  const iv = resolveInterval(interval);

  console.log('resolveInterval 결과:', iv);

  const now = Date.now();
  let end = to ?? alignToIntervalEnd(now, iv);
  end = alignToIntervalEnd(end, iv);
  let start =
    from ??
    (() => {
      let s = end;
      for (let i = 0; i < count; i++) s = subStep(s, iv);
      return s;
    })();

  const seed = (hashStr(stockCode) ^ (start >>> 0) ^ (end >>> 0)) >>> 0;
  const rnd = mulberry32(seed);

  const initialPrice =
    basePrice ??
    Math.round((50_000 + (hashStr(stockCode) % 60_000)) / 100) * 100;

  const out: CandleOut[] = [];
  let t = start;
  let prevClose = initialPrice;

  while (t < end) {
    const nextT = addStep(t, iv);
    if (nextT > end) break;

    const { open, high, low, close, volume } = genBar(rnd, prevClose);
    prevClose = close;

    out.push({
      baseTime: nextT,
      stockCode,
      volume,
      low,
      open,
      close,
      high,
    });

    t = nextT;
  }

  if (out.length === 0) {
    const { open, high, low, close, volume } = genBar(rnd, prevClose);
    out.push({
      baseTime: end,
      stockCode,
      volume,
      low,
      open,
      close,
      high,
    });
  }

  // 생성된 캔들 데이터의 시간 간격 확인
  if (out.length >= 2) {
    const timeDiff = out[1].baseTime - out[0].baseTime;
    console.log('생성된 캔들 시간 간격:', {
      interval,
      expectedStepMs: iv.stepMs,
      actualTimeDiff: timeDiff,
      firstCandle: out[0],
      secondCandle: out[1],
    });
  }

  return { Out: out };
}
