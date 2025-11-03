import { api } from "./client";
import { AnalyzePortfolioResponse } from "./types";

export const analyzePortfolio = async (portfolioId: number) => {
  const res = await api.post<AnalyzePortfolioResponse>("/api/v1/ai/analyze-portfolio", {
    portfolioId,
  });
  return res.data;
};

export type { AnalyzePortfolioResponse };
