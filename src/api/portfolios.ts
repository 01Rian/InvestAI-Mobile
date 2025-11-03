import { api } from "./client";
import {
  CreatePortfolioData,
  CreatePositionData,
  CreatePositionResponse,
  GetPositionResponse,
  Portfolio,
  Position,
  PositionLot,
  UpdatePortfolioData,
} from "./types";

export type {
  CreatePortfolioData,
  CreatePositionData,
  CreatePositionResponse,
  GetPositionResponse,
  Portfolio,
  Position,
  PositionLot,
  UpdatePortfolioData,
};

export const getPortfolios = async () => {
  const res = await api.get<Portfolio[]>("/api/v1/portfolios");
  return res.data;
};
export const getPortfolioById = async (id: number) => {
  const res = await api.get<Portfolio>(`/api/v1/portfolios/${id}`);
  return res.data;
};
export const createPortfolio = async (data: CreatePortfolioData) => {
  const res = await api.post<Portfolio>("/api/v1/portfolios", data);
  return res.data;
};
export const updatePortfolio = async (id: number, data: UpdatePortfolioData) => {
  const res = await api.put<Portfolio>(`/api/v1/portfolios/${id}`, data);
  return res.data;
};
export const deletePortfolio = async (id: number) => {
  const res = await api.delete<{ message: string }>(`/api/v1/portfolios/${id}`);
  return res.data;
};
export const getPositions = async (portfolioId: number) => {
  const res = await api.get<Position[]>(`/api/v1/portfolios/${portfolioId}/positions`);
  return res.data;
};
export const getPosition = async (portfolioId: number, symbol: string) => {
  const res = await api.get<GetPositionResponse>(`/api/v1/portfolios/${portfolioId}/positions/${symbol}`);
  return res.data;
};
export const createPosition = async (portfolioId: number, body: CreatePositionData) => {
  const res = await api.post<CreatePositionResponse>(`/api/v1/portfolios/${portfolioId}/positions`, body);
  return res.data;
};
