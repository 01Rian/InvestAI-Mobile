import { getMarketQuote, MarketQuote, MarketSearchItem, searchMarket } from "@/src/api/market";
import AddPositionModal from "@/src/components/ui/add-position-modal";
import MarketCard from "@/src/components/ui/market-card";
import { BorderRadius, Colors, Spacing } from "@/src/constants/theme";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function ExploreScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"] as any;
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<MarketSearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quote, setQuote] = useState<MarketQuote | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [lastSelectedSymbol, setLastSelectedSymbol] = useState<string | null>(null);
  const isFocused = useIsFocused();
  const mountedRef = useRef(false);

  const handleSearch = () => {
    doSearch(searchQuery);
  };

  const doSearch = async (query: string) => {
    const q = (query || "").trim();
    if (!q) {
      setResults([]);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await searchMarket(q);
      setResults(res);
    } catch (err: any) {
      console.log("search error", err.message ?? err);
      setError("Erro ao buscar. Tente novamente.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCardPress = async (symbol: string) => {
    try {
      setLastSelectedSymbol(symbol);
      setModalVisible(true);
      setQuote(null);
      const q = await getMarketQuote(symbol);
      setQuote(q as MarketQuote);
    } catch (err) {
      console.log("quote fetch error", err);
      setQuote(null);
    }
  };

  // Clear results when returning to this screen (but skip initial mount)
  useEffect(() => {
    if (isFocused) {
      if (mountedRef.current) {
        setResults([]);
        setSearchQuery("");
      } else {
        mountedRef.current = true;
      }
    }
  }, [isFocused]);

  const addToRecent = (symbol: string | null) => {
    if (!symbol) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s !== symbol);
      return [symbol, ...filtered].slice(0, 8);
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header with search bar */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/portfolio")}
              style={[
                styles.backButton,
                { backgroundColor: colors.cardBackground },
                Platform.OS === "web" ? {} : { elevation: 3 },
              ]}
            >
              <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Explore</Text>
          </View>

          <View style={[styles.searchContainer, { backgroundColor: colors.inputBackground }]}>
            <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: "#000" }]}
              placeholder="Search stocks, ETFs, funds..."
              placeholderTextColor={colors.textPlaceholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Popular search suggestions */}
        <View style={styles.suggestionsSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Popular Searches</Text>

          <View style={styles.suggestionsContainer}>
            {["AAPL", "GOOGL", "MSFT", "TSLA", "AMZN", "NVDA"].map((symbol, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.suggestionChip, { backgroundColor: colors.cardBackground }]}
                onPress={() => {
                  setSearchQuery(symbol);
                  doSearch(symbol);
                }}
              >
                <Text style={[styles.suggestionText, { color: colors.textPrimary }]}>{symbol}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Search results */}
        <View style={[styles.recentSection, { paddingTop: 0 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Results</Text>
          {loading && <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>Searching...</Text>}
          {error && <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>{error}</Text>}
          {!loading && results.length === 0 && searchQuery.trim().length > 0 && !error && (
            <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>Nenhum resultado encontrado</Text>
          )}

          {!loading &&
            results.map((item) => (
              <MarketCard key={item.symbol} item={item} colors={colors} onPress={() => handleCardPress(item.symbol)} />
            ))}
        </View>

        <AddPositionModal
          visible={modalVisible}
          quote={quote}
          onClose={() => {
            // When modal closes (added or cancelled), push last selected symbol to recent
            if (lastSelectedSymbol) addToRecent(lastSelectedSymbol);
            setModalVisible(false);
            setResults([]);
            setSearchQuery("");
            setLastSelectedSymbol(null);
          }}
          onCreated={() => {
            // after creating a position, add to recent and clear results
            if (lastSelectedSymbol) addToRecent(lastSelectedSymbol);
            setModalVisible(false);
            setResults([]);
            setSearchQuery("");
            setLastSelectedSymbol(null);
          }}
        />

        {/* Recent searches section */}
        <View style={styles.recentSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Searches</Text>

          {recentSearches.length === 0 ? (
            <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>
              Your recent searches will appear here
            </Text>
          ) : (
            <View style={styles.suggestionsContainer}>
              {recentSearches.map((symbol) => (
                <TouchableOpacity
                  key={symbol}
                  style={[styles.suggestionChip, { backgroundColor: colors.cardBackground }]}
                  onPress={() => {
                    setSearchQuery(symbol);
                    doSearch(symbol);
                  }}
                >
                  <Text style={[styles.suggestionText, { color: colors.textPrimary }]}>{symbol}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl + 10,
    paddingBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.sm,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
      default: {
        boxShadow: "0px 1px 4px rgba(0,0,0,0.05)",
      },
    }),
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  suggestionsSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
  },
  recentSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  suggestionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  suggestionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: "500",
  },
  placeholderText: {
    fontSize: 14,
    textAlign: "left",
    color: "rgba(255, 255, 255, 0.5)",
  },
});
