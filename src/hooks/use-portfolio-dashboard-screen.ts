import { analyzePortfolio } from "@/src/api/ai";
import { Colors } from "@/src/constants/theme";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import { usePortfolioDashboard } from "@/src/hooks/use-portfolio-dashboard";
import { usePortfolios } from "@/src/hooks/use-portfolios";
import { AppDispatch, RootState } from "@/src/store";
import { clearAnalysis, saveAnalysis } from "@/src/store/slices/aiSlice";
import { hexToRgba } from "@/src/utils/color";
import { TIME_PERIOD_OFFSETS, TimePeriod, timePeriods } from "@/src/utils/time-periods";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useWindowDimensions } from "react-native";
import { useDispatch, useSelector } from "react-redux";

type ChartDataset = {
  labels: string[];
  datasets: { data: number[]; color: (opacity?: number) => string; strokeWidth: number }[];
} | null;

export default function usePortfolioDashboardScreen(portfolioId: number) {
  const selectLabelIndexes = useCallback((length: number, desired: number) => {
    if (length === 0) {
      return [] as number[];
    }
    if (desired >= length) {
      return Array.from({ length }, (_, idx) => idx);
    }
    if (desired <= 1) {
      return [0, length - 1];
    }

    const indexes = new Set<number>();
    for (let i = 0; i < desired; i += 1) {
      const ratio = i / (desired - 1);
      const rawIndex = Math.floor((length - 1) * ratio);
      indexes.add(rawIndex);
    }
    indexes.add(0);
    indexes.add(length - 1);

    return Array.from(indexes).sort((a, b) => a - b);
  }, []);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"] as any;

  const { width: screenWidth } = useWindowDimensions();

  const {
    portfolio: selectedPortfolio,
    positions,
    loading,
    metrics,
    history: aggregatedHistory,
  } = usePortfolioDashboard(portfolioId);

  const { getPortfolioById } = usePortfolios();

  const dispatch = useDispatch<AppDispatch>();

  const persistedAnalysis = useSelector((state: RootState) => state.ai?.analyses?.[portfolioId]);

  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [analyzedForId, setAnalyzedForId] = useState<number | null>(null);

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("1M");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPortfolioDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioId]);

  useEffect(() => {
    setAnalysisResult(null);
    setAnalysisError(null);
    setAnalyzedForId(null);
  }, [portfolioId]);

  useEffect(() => {
    if (persistedAnalysis && persistedAnalysis.summary) {
      setAnalysisResult(persistedAnalysis.summary);
      setAnalyzedForId(portfolioId);
    }
  }, [persistedAnalysis, portfolioId]);

  const loadPortfolioDetails = useCallback(async () => {
    try {
      await getPortfolioById(portfolioId);
    } catch (error) {
      console.error("Erro ao carregar portfólio:", error);
    }
  }, [getPortfolioById, portfolioId]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadPortfolioDetails();
    setRefreshing(false);
  }, [loadPortfolioDetails]);

  const filteredHistory = useMemo<{ date: Date; value: number }[]>(() => {
    if (aggregatedHistory.length === 0) {
      return [];
    }

    const offset = TIME_PERIOD_OFFSETS[selectedPeriod];
    if (!offset) {
      return aggregatedHistory;
    }

    const now = Date.now();
    const minimumTimestamp = offset === 0 ? 0 : now - offset;

    return aggregatedHistory.filter((point) => minimumTimestamp === 0 || point.date.getTime() >= minimumTimestamp);
  }, [aggregatedHistory, selectedPeriod]);

  const baseChartWidth = useMemo(() => Math.max(240, screenWidth - 64), [screenWidth]);
  const chartWidth = useMemo(
    () => Math.max(baseChartWidth, filteredHistory.length * 36),
    [baseChartWidth, filteredHistory.length]
  );
  const chartHeight = 180;

  const formatLabel = useCallback(
    (date: Date) => {
      const locale = "pt-BR";
      if (selectedPeriod === "1D") {
        return date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
      }
      if (selectedPeriod === "1W" || selectedPeriod === "1M" || selectedPeriod === "3M") {
        return date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit" });
      }
      return date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "2-digit" });
    },
    [selectedPeriod]
  );

  const chartDataset: ChartDataset = useMemo(() => {
    if (filteredHistory.length === 0) {
      return null;
    }

    const labels = Array.from({ length: filteredHistory.length }, () => "");

    if (selectedPeriod === "ALL") {
      const yearFirstIndex = new Map<number, number>();

      filteredHistory.forEach((point, index) => {
        const year = point.date.getFullYear();
        if (!yearFirstIndex.has(year)) {
          yearFirstIndex.set(year, index);
        }
      });

      const yearEntries = Array.from(yearFirstIndex.entries()).map(([year, index]) => ({ year, index }));
      const yearLabelCount = Math.min(7, yearEntries.length);
      const chosenYearIndexes = selectLabelIndexes(yearEntries.length, yearLabelCount).map(
        (entryIdx) => yearEntries[entryIdx].index
      );

      chosenYearIndexes.forEach((dataIndex) => {
        const year = filteredHistory[dataIndex].date.getFullYear();
        labels[dataIndex] = year.toString().slice(-2).padStart(2, "0");
      });
    } else {
      const labelCount = Math.min(7, filteredHistory.length);
      const chosenIndexes = selectLabelIndexes(filteredHistory.length, labelCount);
      chosenIndexes.forEach((dataIndex) => {
        labels[dataIndex] = formatLabel(filteredHistory[dataIndex].date);
      });
    }

    const dataPoints = filteredHistory.map((point) => Number(point.value));

    return {
      labels,
      datasets: [
        {
          data: dataPoints,
          color: (opacity = 1) => hexToRgba(colors.primary, opacity),
          strokeWidth: 2,
        },
      ],
    };
  }, [filteredHistory, colors.primary, formatLabel, selectedPeriod, selectLabelIndexes]);

  const chartConfig = useMemo(
    () => ({
      backgroundGradientFrom: colors.background,
      backgroundGradientTo: colors.background,
      backgroundGradientFromOpacity: 1,
      backgroundGradientToOpacity: 1,
      fillShadowGradient: hexToRgba(colors.primary, 0.3),
      fillShadowGradientOpacity: 1,
      decimalPlaces: 2,
      color: (opacity = 1) => hexToRgba(colors.primary, opacity),
      labelColor: (opacity = 1) => hexToRgba(colors.textSecondary, opacity),
      propsForDots: {
        r: "3",
        strokeWidth: "1",
        stroke: colors.primary,
      },
      propsForBackgroundLines: {
        stroke: hexToRgba(colors.textSecondary, 0.15),
        strokeDasharray: "3 6",
      },
    }),
    [colors.background, colors.primary, colors.textSecondary]
  );

  const formatYLabel = useCallback((value: string) => {
    const numeric = Number(value);
    if (Number.isNaN(numeric)) {
      return "$0.00";
    }
    return `$${numeric.toFixed(2)}`;
  }, []);

  const handleAnalyze = useCallback(async () => {
    setAnalysisError(null);
    setAnalysisResult(null);
    setAnalysisLoading(true);
    try {
      const res = await analyzePortfolio(portfolioId);

      let summaryText = res.summary as string;
      if (typeof summaryText === "string") {
        summaryText = summaryText.trim();
        if (
          (summaryText.startsWith('"') && summaryText.endsWith('"')) ||
          (summaryText.startsWith("'") && summaryText.endsWith("'"))
        ) {
          summaryText = summaryText.slice(1, -1);
        }
        summaryText = summaryText.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
      }

      setAnalysisResult(summaryText);
      setAnalyzedForId(portfolioId);
      try {
        dispatch(saveAnalysis({ portfolioId, summary: summaryText }));
      } catch (err) {
        console.warn("Failed to persist analysis:", err);
      }
    } catch (err: any) {
      console.error("Erro ao analisar portfólio:", err);
      setAnalysisError(err?.message ?? "Erro ao tentar analisar o portfólio");
      dispatch(clearAnalysis({ portfolioId }));
    } finally {
      setAnalysisLoading(false);
    }
  }, [dispatch, portfolioId]);

  const markdownStyles: Record<string, any> = useMemo(
    () => ({
      body: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
      heading1: { color: colors.textPrimary, fontSize: 20, fontWeight: "700", marginBottom: 8 },
      heading2: { color: colors.textPrimary, fontSize: 18, fontWeight: "700", marginBottom: 6 },
      strong: { fontWeight: "700" },
    }),
    [colors.textPrimary]
  );

  return {
    selectedPortfolio,
    positions,
    loading,
    metrics,
    aggregatedHistory,
    analysisLoading,
    analysisError,
    analysisResult,
    analyzedForId,
    selectedPeriod,
    setSelectedPeriod,
    refreshing,
    handleRefresh,
    chartDataset,
    chartConfig,
    chartWidth,
    chartHeight,
    formatYLabel,
    handleAnalyze,
    markdownStyles,
    timePeriods,
    colors,
  } as const;
}
