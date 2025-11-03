import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Portfolio, Position } from "../api/portfolios";
import { RootState } from "../store";
import { aggregatePortfolioHistory, computePortfolioMetricsFromPositions } from "../utils/portfolio";

export const usePortfolioDashboard = (portfolioId: number | null) => {
  const { portfolio, loading } = useSelector((state: RootState) => {
    const { selectedPortfolio, portfolios, loading: isLoading } = state.portfolio;

    if (portfolioId == null) {
      return { portfolio: selectedPortfolio, loading: isLoading };
    }

    if (selectedPortfolio?.id === portfolioId) {
      return { portfolio: selectedPortfolio, loading: isLoading };
    }

    const resolved = portfolios.find((item: Portfolio) => item.id === portfolioId) ?? null;
    return { portfolio: resolved, loading: isLoading };
  });

  const positions = useMemo<Position[]>(() => portfolio?.positions ?? [], [portfolio]);

  const metrics = useMemo(() => computePortfolioMetricsFromPositions(positions), [positions]);
  const history = useMemo(() => aggregatePortfolioHistory(positions), [positions]);

  return {
    portfolio,
    positions,
    loading,
    metrics,
    history,
  };
};
