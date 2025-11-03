import { hexToRgba } from "@/src/utils/color";
import { TIME_PERIOD_OFFSETS, TimePeriod, timePeriods } from "@/src/utils/time-periods";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { getPosition, GetPositionResponse } from "../api/portfolios";
import { Colors } from "../constants/theme";
import { useColorScheme } from "../hooks/use-color-scheme";

interface PositionDetailScreenProps {
  portfolioId: number;
  symbol: string;
  onBack: () => void;
}

export const PositionDetailScreen: React.FC<PositionDetailScreenProps> = ({ portfolioId, symbol, onBack }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"] as any;
  const [position, setPosition] = useState<GetPositionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTimeFrame, setSelectedTimeFrame] = useState<TimePeriod>("1M");
  const { width: screenWidth } = useWindowDimensions();

  useEffect(() => {
    loadPositionData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioId, symbol]);

  const loadPositionData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPosition(portfolioId, symbol);
      setPosition(data);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || "Erro ao carregar posição";
      setError(errorMessage);
      Alert.alert("Erro", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo<{ date: Date; value: number }[]>(() => {
    if (!position?.history || position.history.length === 0) {
      return [];
    }

    const now = Date.now();
    const minimumTimestamp =
      TIME_PERIOD_OFFSETS[selectedTimeFrame] === 0 ? 0 : now - TIME_PERIOD_OFFSETS[selectedTimeFrame];

    return position.history
      .map((entry) => {
        const timestamp = entry.timestamp || (entry as any).date;
        const closeValue = entry.close ?? (entry as any).price ?? (entry as any).value;
        if (!timestamp) {
          return null;
        }
        const date = new Date(timestamp);
        const numericValue = typeof closeValue === "number" ? closeValue : Number(closeValue);
        if (Number.isNaN(date.getTime()) || !Number.isFinite(numericValue)) {
          return null;
        }
        return { date, value: numericValue };
      })
      .filter((point): point is { date: Date; value: number } => !!point)
      .filter((point) => minimumTimestamp === 0 || point.date.getTime() >= minimumTimestamp)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [position?.history, selectedTimeFrame]);

  const baseChartWidth = useMemo(() => Math.max(240, screenWidth - 64), [screenWidth]);
  const chartWidth = useMemo(() => Math.max(baseChartWidth, chartData.length * 36), [baseChartWidth, chartData.length]);
  const chartHeight = 220;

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

  const formatLabel = useCallback(
    (date: Date) => {
      const locale = "pt-BR";
      if (selectedTimeFrame === "1D") {
        return date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
      }
      if (selectedTimeFrame === "1W" || selectedTimeFrame === "1M" || selectedTimeFrame === "3M") {
        return date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit" });
      }
      return date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "2-digit" });
    },
    [selectedTimeFrame]
  );

  const chartDataset = useMemo(() => {
    if (chartData.length === 0) {
      return null;
    }

    const labels = Array.from({ length: chartData.length }, () => "");

    if (selectedTimeFrame === "ALL") {
      const yearFirstIndex = new Map<number, number>();

      chartData.forEach((point, index) => {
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
        const year = chartData[dataIndex].date.getFullYear();
        labels[dataIndex] = year.toString().slice(-2).padStart(2, "0");
      });
    } else {
      const labelCount = Math.min(7, chartData.length);
      const chosenIndexes = selectLabelIndexes(chartData.length, labelCount);
      chosenIndexes.forEach((dataIndex) => {
        labels[dataIndex] = formatLabel(chartData[dataIndex].date);
      });
    }

    const datasetValues = chartData.map((point) => Number(point.value));

    return {
      labels,
      datasets: [
        {
          data: datasetValues,
          color: (opacity = 1) => hexToRgba(colors.primary, opacity),
          strokeWidth: 2,
        },
      ],
    };
  }, [chartData, colors.primary, formatLabel, selectedTimeFrame, selectLabelIndexes]);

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

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Carregando posição...</Text>
      </View>
    );
  }

  if (!position) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <Ionicons name="alert-circle" size={48} color="#ef4444" />
        <Text style={[styles.errorText, { color: colors.textPrimary }]}>Posição não encontrada</Text>
        <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={loadPositionData}>
          <Text style={[styles.retryButtonText, { color: colors.textPrimary }]}>Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentPrice = position.marketPrice || position.avgPrice;
  const totalValue = currentPrice * position.quantity;
  const profitColor = (position.profit || 0) >= 0 ? "#10b981" : "#ef4444";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.headerContainer, { backgroundColor: colors.background }]}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.cardBackground }]} onPress={onBack}>
              <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.symbolContainer}>
            <View style={[styles.symbolBadge, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[styles.symbol, { color: colors.textPrimary }]}>{position.symbol.substring(0, 2)}</Text>
            </View>
            <Text style={[styles.symbolName, { color: colors.textSecondary }]}>{position.name || position.symbol}</Text>
          </View>

          <View style={styles.priceContainer}>
            <Text style={[styles.currentPrice, { color: colors.textPrimary }]}>${currentPrice.toFixed(2)}</Text>
            <View style={[styles.changeContainer, { backgroundColor: colors.cardBackground }]}>
              <Ionicons
                name={position.profitPct && position.profitPct >= 0 ? "trending-up" : "trending-down"}
                size={16}
                color={profitColor}
              />
              <Text style={[styles.changeText, { color: profitColor }]}>
                {position.profit && position.profit >= 0 ? "+" : ""}${position.profit?.toFixed(2) || "0.00"} (
                {position.profitPct?.toFixed(2) || "0.00"}%)
              </Text>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View style={[styles.statItem, { backgroundColor: colors.cardBackground }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Quantidade</Text>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>{position.quantity}</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: colors.cardBackground }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Preço Médio</Text>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>${position.avgPrice.toFixed(2)}</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: colors.cardBackground }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Valor Total</Text>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>${totalValue.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        )}

        {/* Gráfico de Performance */}
        {position && (
          <View style={[styles.chartSection, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.chartHeader}>
              <Text style={[styles.chartTitle, { color: colors.textPrimary }]}>Price History</Text>
            </View>

            {/* Timeframe Selector */}
            <View style={[styles.timeFrameContainer, { backgroundColor: colors.background }]}>
              {timePeriods.map((tf) => (
                <TouchableOpacity
                  key={tf}
                  style={[
                    styles.timeFrameButton,
                    selectedTimeFrame === tf && [styles.timeFrameButtonActive, { backgroundColor: colors.primary }],
                  ]}
                  onPress={() => setSelectedTimeFrame(tf)}
                >
                  <Text
                    style={[
                      styles.timeFrameText,
                      selectedTimeFrame === tf && styles.timeFrameTextActive,
                      { color: selectedTimeFrame === tf ? colors.textPrimary : colors.textSecondary },
                    ]}
                  >
                    {tf}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Chart */}
            <View style={styles.chartContainer}>
              <View style={[styles.chartWrapper, { backgroundColor: colors.background }]}>
                {chartDataset ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator style={styles.chartScroll}>
                    <LineChart
                      data={chartDataset}
                      width={chartWidth}
                      height={chartHeight}
                      chartConfig={chartConfig}
                      bezier
                      fromZero
                      withVerticalLines={false}
                      style={styles.chartKit}
                      formatYLabel={formatYLabel}
                      segments={4}
                      transparent
                    />
                  </ScrollView>
                ) : (
                  <View style={styles.chartEmptyState}>
                    <Text style={{ color: colors.textSecondary }}>Sem dados para o período selecionado</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}

        {/* About */}
        <View style={styles.aboutSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>About {position.symbol}</Text>
          <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et
            dolore magna aliqua.
          </Text>
          <TouchableOpacity>
            <Text style={[styles.readMore, { color: colors.primary }]}>Read More</Text>
          </TouchableOpacity>
        </View>

        {/* Recent News */}
        <View style={styles.newsSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent News</Text>

          <View style={styles.newsItem}>
            <Ionicons name="newspaper" size={20} color={colors.textSecondary} />
            <Text style={[styles.newsItemText, { color: colors.textSecondary }]}>
              {position.symbol} Q3 Earnings Beat Estimates (1 hours ago)
            </Text>
          </View>

          <View style={styles.newsItem}>
            <Ionicons name="newspaper" size={20} color={colors.textSecondary} />
            <Text style={[styles.newsItemText, { color: colors.textSecondary }]}>
              Analyst Upgrades {position.symbol} Stock
            </Text>
          </View>

          <View style={styles.newsItem}>
            <Ionicons name="newspaper" size={20} color={colors.textSecondary} />
            <Text style={[styles.newsItemText, { color: colors.textSecondary }]}>New Product Launch Rumors</Text>
          </View>
        </View>

        {/* Lots Breakdown */}
        <View style={styles.lotsSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Purchase Lots</Text>

          {position.lots.map((lot, index) => (
            <View key={lot.id} style={[styles.lotItem, { backgroundColor: colors.cardBackground }]}>
              <View style={styles.lotHeader}>
                <Text style={[styles.lotLabel, { color: colors.textPrimary }]}>Lote {index + 1}</Text>
                <Text style={[styles.lotDate, { color: colors.textSecondary }]}>{lot.date}</Text>
              </View>

              <View style={styles.lotDetails}>
                <View style={styles.lotDetail}>
                  <Text style={[styles.lotDetailLabel, { color: colors.textSecondary }]}>Quantidade</Text>
                  <Text style={[styles.lotDetailValue, { color: colors.textPrimary }]}>{lot.quantity} unidades</Text>
                </View>

                <View style={styles.lotDetail}>
                  <Text style={[styles.lotDetailLabel, { color: colors.textSecondary }]}>Preço Unitário</Text>
                  <Text style={[styles.lotDetailValue, { color: colors.textPrimary }]}>${lot.price.toFixed(2)}</Text>
                </View>

                <View style={styles.lotDetail}>
                  <Text style={[styles.lotDetailLabel, { color: colors.textSecondary }]}>Moeda</Text>
                  <Text style={[styles.lotDetailValue, { color: colors.textPrimary }]}>{lot.currency}</Text>
                </View>

                <View style={styles.lotDetail}>
                  <Text style={[styles.lotDetailLabel, { color: colors.textSecondary }]}>Valor Total</Text>
                  <Text style={[styles.lotDetailValue, { color: colors.textPrimary }]}>
                    ${(lot.quantity * lot.price).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  } as const,
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
  } as const,
  loadingText: {
    marginTop: 12,
    color: "#6b7280",
    fontSize: 14,
  } as const,
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 20,
  } as const,
  errorText: {
    fontSize: 16,
    color: "#ef4444",
    marginTop: 12,
    textAlign: "center",
  } as const,
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#3b82f6",
    borderRadius: 8,
  } as const,
  retryButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  } as const,
  headerContainer: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  } as const,
  headerTop: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 20,
  } as const,
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  } as const,
  symbolContainer: {
    alignItems: "center",
    marginBottom: 20,
  } as const,
  symbolBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  } as const,
  symbol: {
    fontSize: 24,
    fontWeight: "bold",
  } as const,
  symbolName: {
    fontSize: 14,
    marginBottom: 12,
    textAlign: "center",
  } as const,
  priceContainer: {
    alignItems: "center",
    marginBottom: 20,
  } as const,
  currentPrice: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 8,
  } as const,
  changeContainer: {
    flexDirection: "row" as const,
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  } as const,
  changeText: {
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 6,
  } as const,
  statsGrid: {
    flexDirection: "row" as const,
    justifyContent: "space-between",
    backgroundColor: "transparent",
    borderRadius: 12,
    padding: 0,
  } as const,
  statItem: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 3,
  } as const,
  statLabel: {
    fontSize: 10,
    marginBottom: 4,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  } as const,
  statValue: {
    fontSize: 13,
    fontWeight: "600",
  } as const,
  errorBanner: {
    backgroundColor: "#fee2e2",
    borderLeftWidth: 4,
    borderLeftColor: "#dc2626",
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 6,
  } as const,
  errorBannerText: {
    color: "#991b1b",
    fontSize: 13,
  } as const,
  chartSection: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    ...Platform.select({
      web: {
        boxShadow: "0px 2px 8px rgba(0,0,0,0.1)",
      },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
      },
    }),
  } as const,
  chartHeader: {
    marginBottom: 12,
  } as const,
  chartTitle: {
    fontSize: 18,
    fontWeight: "bold",
  } as const,
  timeFrameContainer: {
    flexDirection: "row" as const,
    justifyContent: "space-between",
    marginBottom: 16,
    borderRadius: 12,
    padding: 4,
  } as const,
  timeFrameButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  } as const,
  timeFrameButtonActive: {
    // backgroundColor will be set dynamically
  } as const,
  timeFrameText: {
    fontSize: 13,
    fontWeight: "600",
  } as const,
  timeFrameTextActive: {
    // color will be set dynamically
  } as const,
  chartContainer: {
    marginTop: 8,
    alignItems: "center",
  } as const,
  chartWrapper: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  } as const,
  chartScroll: {
    width: "100%",
  } as const,
  chartKit: {
    borderRadius: 12,
  } as const,
  chartEmptyState: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
  } as const,
  analysisSection: {
    paddingHorizontal: 16,
    marginTop: 20,
  } as const,
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 12,
  } as const,
  aboutSection: {
    paddingHorizontal: 16,
    marginTop: 20,
    paddingBottom: 12,
  } as const,
  aboutText: {
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 20,
    marginBottom: 12,
  } as const,
  readMore: {
    color: "#3b82f6",
    fontSize: 14,
    fontWeight: "600",
  } as const,
  newsSection: {
    paddingHorizontal: 16,
    marginTop: 20,
    paddingBottom: 12,
  } as const,
  newsItem: {
    flexDirection: "row" as const,
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
  } as const,
  newsItemText: {
    fontSize: 13,
    color: "#6b7280",
    flex: 1,
    lineHeight: 18,
  } as const,
  lotsSection: {
    paddingHorizontal: 16,
    marginTop: 20,
    paddingBottom: 12,
  } as const,
  lotItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      web: {
        boxShadow: "0px 1px 4px rgba(0,0,0,0.05)",
      },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      },
    }),
  } as const,
  lotHeader: {
    flexDirection: "row" as const,
    justifyContent: "space-between",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 12,
  } as const,
  lotLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1f2937",
  } as const,
  lotDate: {
    fontSize: 12,
    color: "#9ca3af",
  } as const,
  lotDetails: {
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: 16,
  } as const,
  lotDetail: {
    flex: 1,
    minWidth: "45%",
  } as const,
  lotDetailLabel: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 4,
  } as const,
  lotDetailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
  } as const,
  actionsSection: {
    flexDirection: "row" as const,
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 20,
  } as const,
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  } as const,
  buyButton: {
    backgroundColor: "#4FC3F7",
  } as const,
  sellButton: {
    backgroundColor: "#06b6d4",
  } as const,
  actionButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  } as const,
  // makeAnalyzeBox removed (moved to portfolio-dashboard)
});
