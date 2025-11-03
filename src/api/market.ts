import { api } from "./client";

export interface MarketSearchItem {
  description: string;
  displaySymbol: string;
  symbol: string;
  type: string;
}

export interface MarketSearchResponse {
  results: MarketSearchItem[];
  count: number;
}

export const searchMarket = async (query: string): Promise<MarketSearchItem[]> => {
  const res = await api.get<MarketSearchResponse>("/api/v1/market/search", { params: { query } });
  return res.data?.results ?? [];
};

export interface MarketQuote {
  symbol: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  highPrice?: number;
  lowPrice?: number;
  openPrice?: number;
  previousClose?: number;
  timestamp?: string;
}

export const getMarketQuote = async (symbol: string): Promise<MarketQuote> => {
  const res = await api.get<MarketQuote>(`/api/v1/market/quote/${encodeURIComponent(symbol)}`);
  return res.data;
};

export default {
  searchMarket,
};
