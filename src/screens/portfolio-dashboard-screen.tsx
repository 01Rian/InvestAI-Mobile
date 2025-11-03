import { Position } from "@/src/api/portfolios";
import PositionCard from "@/src/components/ui/position-card";
import { BorderRadius, Spacing } from "@/src/constants/theme";
import usePortfolioDashboardScreen from "@/src/hooks/use-portfolio-dashboard-screen";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import Markdown from "react-native-markdown-display";

interface PortfolioDashboardScreenProps {
  portfolioId: number;
}

export default function PortfolioDashboardScreen({ portfolioId }: PortfolioDashboardScreenProps) {
  const router = useRouter();
  const {
    selectedPortfolio,
    positions,
    loading,
    metrics,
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
  } = usePortfolioDashboardScreen(portfolioId);

  if (loading && !selectedPortfolio) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!selectedPortfolio) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>Portfólio não encontrado</Text>
        </View>
      </View>
    );
  }

  const totalValue = metrics.totalValue;
  const totalProfit = metrics.totalProfit;
  const totalProfitPctValue = totalValue > 0 ? (totalProfit / totalValue) * 100 : 0;
  const formattedProfitPct = totalProfitPctValue.toFixed(2);
  const isPositive = totalProfitPctValue >= 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.cardBackground }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{selectedPortfolio.name}</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={[styles.totalValueCard, { backgroundColor: colors.cardBackground }]}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total Portfolio Value</Text>
          <Text style={[styles.totalValue, { color: colors.textPrimary }]}>
            ${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
          <View style={styles.changeContainer}>
            <Ionicons
              name={isPositive ? "trending-up" : "trending-down"}
              size={18}
              color={isPositive ? "#00C853" : "#FF5252"}
            />
            <Text style={[styles.changeText, { color: isPositive ? "#00C853" : "#FF5252" }]}>
              {isPositive ? "+" : ""}
              {formattedProfitPct}% Today
            </Text>
          </View>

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
                  <Text style={{ color: colors.textSecondary }}>Sem histórico disponível para o período</Text>
                </View>
              )}
            </View>

            <View style={styles.periodContainer}>
              {timePeriods.map((period) => (
                <TouchableOpacity
                  key={period}
                  style={[
                    styles.periodButton,
                    selectedPeriod === period && {
                      backgroundColor: colors.primary,
                    },
                  ]}
                  onPress={() => setSelectedPeriod(period)}
                >
                  <Text
                    style={[
                      styles.periodText,
                      {
                        color: selectedPeriod === period ? "#fff" : colors.textSecondary,
                      },
                    ]}
                  >
                    {period}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
        <View style={[styles.analysisSection, { marginTop: 12 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>AI-Powered Analysis</Text>

          <TouchableOpacity
            style={[styles.makeAnalyzeBox, { backgroundColor: colors.cardBackground }]}
            onPress={handleAnalyze}
            disabled={analysisLoading}
          >
            <Ionicons name="sparkles" size={24} color={colors.primary} />
            {analysisLoading ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Text style={[styles.makeAnalyzeText, { color: colors.textPrimary }]}>Make Analyze</Text>
            )}
          </TouchableOpacity>

          {analysisResult && analyzedForId === portfolioId ? (
            <View style={[styles.analysisContainer, { backgroundColor: colors.background }]}>
              <Markdown style={markdownStyles} key={analysisResult ? analysisResult.length : "no-md"}>
                {analysisResult}
              </Markdown>
            </View>
          ) : analysisError ? (
            <View style={[styles.analysisContainer, { backgroundColor: colors.background }]}>
              <Text style={[styles.analysisText, { color: "#FF6B6B" }]}>{analysisError}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.holdingsSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Current Holdings ({positions.length})
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {positions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="briefcase-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Nenhuma posição neste portfólio</Text>
            </View>
          ) : (
            positions.map((position: Position, index: number) => (
              <PositionCard key={index} position={position} colors={colors} portfolioId={portfolioId} />
            ))
          )}
        </View>
      </ScrollView>

      <View style={[styles.bottomNav, { backgroundColor: colors.cardBackground }]}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/(tabs)/portfolio")}>
          <Ionicons name="home" size={24} color={colors.primary} />
          <Text style={[styles.navText, { color: colors.primary }]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/(tabs)/explore")}>
          <Ionicons name="compass-outline" size={24} color={colors.textSecondary} />
          <Text style={[styles.navText, { color: colors.textSecondary }]}>Explore</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/(tabs)/portfolio")}>
          <Ionicons name="briefcase-outline" size={24} color={colors.primary} />
          <Text style={[styles.navText, { color: colors.primary }]}>Portfolio</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/(tabs)/settings")}>
          <Ionicons name="settings-outline" size={24} color={colors.textSecondary} />
          <Text style={[styles.navText, { color: colors.textSecondary }]}>Settings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl + 10,
    paddingBottom: Spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
  },
  totalValueCard: {
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  totalLabel: {
    fontSize: 14,
    marginBottom: Spacing.xs,
  },
  totalValue: {
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: Spacing.xs,
  },
  changeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  changeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  chartContainer: {
    marginTop: Spacing.md,
    alignItems: "center",
  },
  chartWrapper: {
    width: "100%",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  chartScroll: {
    width: "100%",
  },
  chartKit: {
    borderRadius: BorderRadius.lg,
  },
  chartEmptyState: {
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  periodContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.xs,
  },
  periodButton: {
    flex: 1,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  periodText: {
    fontSize: 12,
    fontWeight: "600",
  },
  holdingsSection: {
    paddingHorizontal: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: Spacing.md,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    marginTop: Spacing.md,
    fontSize: 14,
  },
  positionCard: {
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    overflow: "hidden",
  },
  positionCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  symbolContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  symbolBadge: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  symbolText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 20,
  },
  symbolInfo: {
    flex: 1,
  },
  symbolName: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  companyName: {
    fontSize: 13,
  },
  priceInfo: {
    alignItems: "flex-end",
  },
  shareCount: {
    fontSize: 13,
    marginBottom: 4,
  },
  percentChange: {
    fontSize: 14,
    fontWeight: "700",
  },
  miniChartContainer: {
    marginBottom: Spacing.md,
    height: 60,
  },
  miniChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: "100%",
    gap: 2,
  },
  miniChartBar: {
    flex: 1,
    borderRadius: 1,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  detailCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  detailCellLabel: {
    fontSize: 11,
    marginBottom: 4,
    fontWeight: "500",
  },
  detailCellValue: {
    fontSize: 13,
    fontWeight: "700",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  navItem: {
    alignItems: "center",
    gap: 4,
  },
  navText: {
    fontSize: 12,
    fontWeight: "500",
  },
  analysisContainer: {
    marginTop: 12,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  analysisText: {
    fontSize: 14,
    lineHeight: 20,
  },
  analysisSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: 12,
    marginBottom: Spacing.lg,
  },
  makeAnalyzeBox: {
    padding: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 12,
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
  },
  makeAnalyzeText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
