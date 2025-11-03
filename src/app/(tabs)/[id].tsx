import PortfolioDashboardScreen from "@/src/screens/portfolio-dashboard-screen";
import { useLocalSearchParams } from "expo-router";
import React from "react";

export default function PortfolioDashboard() {
  const { id } = useLocalSearchParams();

  if (!id || typeof id !== "string") {
    return null;
  }

  const portfolioId = parseInt(id, 10);

  return <PortfolioDashboardScreen portfolioId={portfolioId} />;
}
