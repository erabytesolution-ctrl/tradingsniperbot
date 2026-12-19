export interface MarketTicker {
  symbol: string;
  price: number;
  change24h: number;
  updatedAt: number;
}

export interface DataServiceStatus {
  configured: boolean;
  connected: boolean;
  error?: string;
}
