import { MarketSearchItem } from "@/src/api/market";
import { BorderRadius, Spacing } from "@/src/constants/theme";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface MarketCardProps {
  item: MarketSearchItem;
  colors: any;
  onPress?: () => void;
}

export default function MarketCard({ item, colors, onPress }: MarketCardProps) {
  useColorScheme();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.cardBackground }]}
    >
      <View style={styles.header}>
        <View style={styles.symbolContainer}>
          <View style={[styles.symbolBadge, { backgroundColor: colors.primary + "20" }]}>
            <Text style={[styles.symbolText, { color: colors.primary }]}>{item.displaySymbol.substring(0, 1)}</Text>
          </View>
          <View style={styles.symbolInfo}>
            <Text style={[styles.symbolName, { color: colors.textPrimary }]}>{item.displaySymbol}</Text>
            <Text style={[styles.companyName, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.description}
            </Text>
          </View>
        </View>

        <Text style={[styles.typeText, { color: colors.textSecondary }]}>{item.type}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.04)",
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
      android: { elevation: 1 },
      default: { boxShadow: "0px 1px 3px rgba(0,0,0,0.05)" },
    }),
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  symbolText: { fontWeight: "600", fontSize: 18 },
  symbolInfo: { flex: 1 },
  symbolName: { fontSize: 16, fontWeight: "600", marginBottom: 2 },
  companyName: { fontSize: 12, opacity: 0.85 },
  typeText: { fontSize: 12, fontWeight: "600" },
});
