export interface Lot {
  id: number;
  quantity: number;
  price: number;
  currency: string;
  date: string;
}

export interface PositionHistoryEntry {
  timestamp: string;
  close: number;
}

export interface Position {
  symbol: string;
  quantity: number;
  avgPrice: number;
  lots: Lot[];
  marketPrice?: number | null;
  marketCurrency?: string | null;
  marketValue?: number | null;
  profit?: number | null;
  profitPct?: number | null;
  history?: PositionHistoryEntry[] | any[];
  name?: string;
  type?: string;
}

export interface CreatePositionWithMarketPrice {
  symbol: string;
  quantity: number;
  currency: string;
  date?: string;
  name?: string;
  type?: string;
  useMarketPrice?: true;
}

export interface CreatePositionWithManualPrice {
  symbol: string;
  quantity: number;
  currency: string;
  price?: number;
  buyPrice?: number;
  date?: string;
  name?: string;
  type?: string;
  useMarketPrice?: false;
}

export type CreatePositionData = CreatePositionWithMarketPrice | CreatePositionWithManualPrice;

export interface CreatePositionResponse {
  position: Position;
}

export type GetPositionResponse = Position;

export type PositionLot = Lot;

export interface Portfolio {
  id: number;
  name: string;
  currency: string;
  createdAt: string;
  positions?: Position[];
}

export interface CreatePortfolioData {
  name: string;
  currency: string;
}

export interface UpdatePortfolioData {
  name?: string;
  currency?: string;
}

export interface AnalyzePortfolioResponse {
  summary: string;
}
