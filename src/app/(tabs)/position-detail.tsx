import { PositionDetailScreen } from "@/src/screens/position-detail-screen";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";

export default function PositionDetail() {
  const router = useRouter();
  const { portfolioId, symbol } = useLocalSearchParams();

  if (!portfolioId || !symbol || typeof portfolioId !== "string" || typeof symbol !== "string") {
    return null;
  }

  const parsedPortfolioId = parseInt(portfolioId, 10);

  return <PositionDetailScreen portfolioId={parsedPortfolioId} symbol={symbol} onBack={() => router.back()} />;
}
