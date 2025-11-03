import { Position } from "@/src/api/portfolios";
import { BorderRadius, Colors, Spacing } from "@/src/constants/theme";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface PositionCardProps {
  position: Position;
  colors: any;
  portfolioId: number;
}

export default function PositionCard({ position, colors, portfolioId }: PositionCardProps) {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isPositive = (position.profitPct ?? 0) >= 0;
  const profitColor = isPositive ? Colors[colorScheme ?? "dark"].secondary : "#FF5252";
  const priceChange = (position.marketPrice ?? 0) - position.avgPrice;
  const priceChangeSign = priceChange >= 0 ? "+" : "";

  const handlePress = () => {
    router.push(`/position-detail?portfolioId=${portfolioId}&symbol=${position.symbol}`);
  };

  return (
    <TouchableOpacity 
      style={[styles.positionCard, { backgroundColor: colors.cardBackground }]} 
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {/* Header com símbolo e info básica */}
      <View style={styles.positionCardHeader}>
        <View style={styles.symbolContainer}>
          <View style={[styles.symbolBadge, { backgroundColor: colors.primary + "20" }]}>
            <Text style={[styles.symbolText, { color: colors.primary }]}>{position.symbol.substring(0, 1)}</Text>
          </View>
          <View style={styles.symbolInfo}>
            <Text style={[styles.symbolName, { color: colors.textPrimary }]}>{position.symbol}</Text>
            <Text style={[styles.companyName, { color: colors.textSecondary }]}>{position.name || "Stock"}</Text>
          </View>
        </View>

        <View style={styles.priceInfo}>
          <Text style={[styles.shareCount, { color: colors.textSecondary }]}>{position.quantity} shares</Text>
          <View style={styles.percentChangeContainer}>
            <Ionicons
              name={isPositive ? "trending-up" : "trending-down"}
              size={16}
              color={profitColor}
            />
            <Text style={[styles.percentChange, { color: profitColor }]}>
              {isPositive ? "+" : ""}
              {(position.profitPct ?? 0).toFixed(2)}%
            </Text>
          </View>
        </View>
      </View>

      {/* Price Details Row */}
      <View style={styles.detailsRow}>
        <View style={styles.detailCell}>
          <Text style={[styles.detailCellLabel, { color: colors.textSecondary }]}>Avg</Text>
          <Text style={[styles.detailCellValue, { color: colors.textPrimary }]}>${position.avgPrice.toFixed(2)}</Text>
        </View>
        <View style={styles.detailCell}>
          <Text style={[styles.detailCellLabel, { color: colors.textSecondary }]}>Mkt</Text>
          <Text style={[styles.detailCellValue, { color: colors.textPrimary }]}>
            ${(position.marketPrice ?? position.avgPrice).toFixed(2)}
          </Text>
        </View>
        <View style={styles.detailCell}>
          <Text style={[styles.detailCellLabel, { color: colors.textSecondary }]}>Value</Text>
          <Text style={[styles.detailCellValue, { color: colors.textPrimary }]}>
            ${(position.marketValue ?? 0).toFixed(2)}
          </Text>
        </View>
        <View style={styles.detailCell}>
          <Text style={[styles.detailCellLabel, { color: colors.textSecondary }]}>24h</Text>
          <Text style={[styles.detailCellValue, { color: profitColor }]}>
            {priceChangeSign}${Math.abs(priceChange).toFixed(2)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  positionCard: {
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
      default: {
        boxShadow: "0px 1px 3px rgba(0,0,0,0.05)",
      },
    }),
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
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  symbolText: {
    fontWeight: "600",
    fontSize: 18,
  },
  symbolInfo: {
    flex: 1,
  },
  symbolName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  companyName: {
    fontSize: 12,
    opacity: 0.8,
  },
  priceInfo: {
    alignItems: "flex-end",
  },
  shareCount: {
    fontSize: 12,
    marginBottom: 4,
    opacity: 0.8,
  },
  percentChangeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  percentChange: {
    fontSize: 13,
    fontWeight: "600",
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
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
    opacity: 0.7,
  },
  detailCellValue: {
    fontSize: 13,
    fontWeight: "600",
  },
});
