import { Portfolio, Position } from "../api/portfolios";

export interface PortfolioMetrics {
  totalInvested: number;
  totalValue: number;
  totalProfit: number;
  totalProfitPct: number;
}

export interface PortfolioHistoryPoint {
  date: Date;
  value: number;
}

function toNumeric(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function computePortfolioMetricsFromPositions(positions: Position[] | undefined | null): PortfolioMetrics {
  let totalInvested = 0;
  let totalValue = 0;
  let totalProfit = 0;

  const safePositions = positions ?? [];

  safePositions.forEach((position) => {
    const quantity = toNumeric(position.quantity);
    const avgPrice = toNumeric(position.avgPrice);
    const invested = quantity * avgPrice;
    const currentValue = position.marketValue != null ? toNumeric(position.marketValue) : invested;

    const explicitProfit = position.profit != null ? toNumeric(position.profit) : currentValue - invested;

    totalInvested += invested;
    totalValue += currentValue;
    totalProfit += explicitProfit;
  });

  const totalProfitPct = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;

  return {
    totalInvested,
    totalValue,
    totalProfit,
    totalProfitPct,
  };
}

export function computePortfolioTotals(portfolios: Portfolio[]): PortfolioMetrics {
  let totalInvested = 0;
  let totalValue = 0;
  let totalProfit = 0;

  portfolios.forEach((portfolio) => {
    const metrics = computePortfolioMetricsFromPositions(portfolio.positions);
    totalInvested += metrics.totalInvested;
    totalValue += metrics.totalValue;
    totalProfit += metrics.totalProfit;
  });

  const totalProfitPct = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;

  return {
    totalInvested,
    totalValue,
    totalProfit,
    totalProfitPct,
  };
}

export function aggregatePortfolioHistory(positions: Position[] | undefined | null): PortfolioHistoryPoint[] {
  const safePositions = positions ?? [];
  const aggregated = new Map<number, number>();

  safePositions.forEach((position) => {
    const quantity = toNumeric(position.quantity);
    if (!position.history || position.history.length === 0 || quantity === 0) {
      return;
    }

    position.history.forEach((entry) => {
      const rawTimestamp = (entry as any).timestamp ?? (entry as any).date;
      const rawValue = (entry as any).close ?? (entry as any).price ?? (entry as any).value;

      if (!rawTimestamp) {
        return;
      }

      const timestamp = new Date(rawTimestamp).getTime();
      const value = toNumeric(rawValue);

      if (!Number.isFinite(timestamp) || !Number.isFinite(value)) {
        return;
      }

      const previous = aggregated.get(timestamp) ?? 0;
      aggregated.set(timestamp, previous + value * quantity);
    });
  });

  return Array.from(aggregated.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([timestamp, value]) => ({ date: new Date(timestamp), value }));
}
