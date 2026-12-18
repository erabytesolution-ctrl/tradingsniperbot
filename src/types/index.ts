export type Sentiment = "Bullish" | "Bearish" | "Neutral";
export type SecurityStatus = "Safe" | "Warn";

export interface TokenQuote {
  id: string;
  name: string;
  ticker: string;
  age: string;
  liquidity: number;
  marketCap: number;
  holders: number;
  devHolding: number;
  dex: "Pump.fun" | "Raydium";
  security: SecurityStatus;
  change24h: number;
  sparkline: number[];
}

export interface Holding {
  symbol: string;
  name: string;
  balance: number;
  avgEntry: number;
  value: number;
  pnl: number;
  color: string;
}

export interface Strategy {
  id: string;
  name: string;
  dex: "Pump.fun" | "Raydium" | "Both";
  buyAmount: number;
  takeProfit: number;
  stopLoss: number;
  active: boolean;
}

export interface AiSignal {
  id: string;
  action: "BUY" | "SELL";
  ticker: string;
  confidence: number;
  reason: string;
  time: string;
}
