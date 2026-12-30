export type Status = "ACTIVE" | "INACTIVE";
export type Side = "BUY" | "SELL";

export interface ConfigInput {
  contractName: string;
  pcrExchange: string;
  pcrExpiry: string;
  tradeExchange: string;
  tradeInstrumentType: string;
  tradeContractName: string;
  tradeExpiry: string;
  timeframeMinutes: number;
  lotsPerTrade: number;
  status: Status;
  pcrBullishStartLevel: number; // default 1.2
  pcrBearishStartLevel: number; // default 0.8
  strikesAroundAtm: number; // 0 = all strikes
  side: Side;
  underlyingExchange: string;
  underlyingToken: string;
  // only returned by the API / editable via PATCH
  pcrStep?: number;
  pcrBullishStep?: number; // default 0.1
  pcrBearishStep?: number; // default 0.1
  maxTradesPerSide?: number; // default 5, caps pcrLots on both sides
  startTime?: string; // 'HH:MM:SS' IST
  stopTime?: string; // 'HH:MM:SS' IST
  productType?: string;
  useOiChange?: boolean; // true = PCR from (oi - poi), false/undefined = total OI
  priceLevel?: number; // 0 / empty = price filter off
  exitOppositeEnabled?: boolean; // true = exit opposite-trend positions when price sustains across priceLevel
  exitSustainMinutes?: number; // default 3
  enablePartialBookingLogic?: boolean; // default false
  farPercentage?: number; // percent, default 0.16
  lockMaxQuantityPercent?: number; // percent of maxTradesPerSide, default 50
  enableAutoSquareOff?: boolean; // default false
  autoSquareOffTime?: string; // 'HH:MM:SS' IST
}

export interface PcrConfig extends ConfigInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface OpenPosition {
  exchange: string;
  token: string;
  tradingSymbol: string;
  optType: string;
  lotSize: number;
  netQty: number;
  netLots: number;
  avgPrice: number;
  ltp: number;
  pnl: number;
}

export interface LiveStrategy {
  configId: string;
  contractName: string;
  pcrExchange: string;
  pcrExpiry: string;
  strategyActive: boolean;
  side: string;
  timeframeMinutes: number;
  underlying: {
    exchange: string;
    token: string;
    ltp: number;
    spotLtp?: number | null;
    source?: "SPOT" | "SYNTHETIC";
  };
  totalCallOi: number;
  totalPutOi: number;
  pcr: number;
  useOiChange?: boolean;
  pcrBullishStartLevel: number;
  pcrBearishStartLevel: number;
  // pcrStep: number;
  pcrBullishStep: number;
  pcrBearishStep: number;
  maxTradesPerSide?: number;
  startTime?: string | null;
  stopTime?: string | null;
  tradingWindowOpen?: boolean;
  priceLevel?: number; // 0 = off
  priceOk?: boolean; // false = price gate is blocking new trades
  partialBooking?: {
    enabled: boolean;
    farPercentage: number;
    lockMaxQuantityPercent: number;
    locked: boolean;
    trend: "BULLISH" | "BEARISH" | null;
    lockedMaxTrades: number | null;
    lockedAt: string | null;
  };
  lots: {
    direction: string;
    pcrLots: number;
    rawPcrLots?: number; // steps before the cap
    capped?: boolean;
    lotsPerTrade: number;
    targetLots: number;
  };
  optionType: string;
  contractToTrade: {
    exchange: string;
    token: string;
    symbol: string;
    tradingSymbol: string;
    expiry: string;
    instrument: string;
    optType: string;
    strikePrice: number;
    lotSize: number;
  } | null;
  contractReason: string | null;
  openPositions: OpenPosition[];
  totalOpenLots: number;
  positionsOk: boolean;
  feed: {
    totalStrikes: number;
    received: number;
    coverage: number;
    excluded?: number;
  };
  pcrStrikes?: {
    strikesAroundAtm: number; // 0 = all strikes
    atmStrike: number | null;
    callCount: number;
    putCount: number;
    strikes: {
      strike: number;
      pcr?: number | null;
      ce: {
        tradingSymbol: string;
        token: string;
        oi: number | null; // value used for PCR (net, or oi - poi)
        totalOi?: number | null; // raw oi
        poi?: number | null; // previous-day closing oi
        ltp?: number | null;
      } | null;
      pe: {
        tradingSymbol: string;
        token: string;
        oi: number | null; // value used for PCR (net, or oi - poi)
        totalOi?: number | null; // raw oi
        poi?: number | null; // previous-day closing oi
        ltp?: number | null;
      } | null;
    }[];
  };
  lastExecution: null | {
    at: string;
    pcr: number;
    targetLots: number;
    heldLots: number;
    trendExit?: boolean; // true = written by the trend-exit service
    autoSquareOff?: boolean; // true = written by auto square-off
    trend?: "BULLISH" | "BEARISH"; // which side was exited
    priceLevel?: number;
    priceOk?: boolean;
    status: string;
    plan?: {
      tradingSymbol: string;
      side: string;
      quantity: number;
      reason: string;
    }[];
    results?: {
      tradingSymbol: string;
      side: string;
      quantity: number;
      price?: number;
      ok: boolean;
      orderNo?: string;
      reason: string;
    }[];
    error?: string;
  };
  trendExit?: null | {
    state: "NO_DATA" | "ON_LEVEL" | "COUNTING" | "DUE" | "NO_POSITION";
    zone?: "ABOVE" | "BELOW";
    trendToExit?: "BULLISH" | "BEARISH";
    level: number;
    ltp?: number | null;
    since?: string;
    exitAt?: string;
    remainingSeconds?: number | null;
    lastResult?: string;
    lastReason?: string;
  };
  updatedAt: string;
}

export interface KillResult {
  status: "SKIPPED" | "NOOP" | "DRY_RUN" | "EXECUTED" | "FAILED";
  reason?: string;
  configStatus: string;
  orders: {
    tradingSymbol: string;
    side: string;
    quantity: number;
    ok?: boolean;
    error?: string;
  }[];
}
