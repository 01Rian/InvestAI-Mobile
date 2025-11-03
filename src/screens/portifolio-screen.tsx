import { CreatePortfolioModal } from "@/src/components/ui/create-portfolio-modal";
import { EditPortfolioModal } from "@/src/components/ui/edit-portfolio-modal";
import { BorderRadius, Colors, Spacing } from "@/src/constants/theme";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import { usePortfolios } from "@/src/hooks/use-portfolios";
import { RootState } from "@/src/store";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";

export default function PortfolioScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"] as any;
  const {
    portfolios,
    loading,
    error,
    getPortfolios,
    createPortfolio,
    updatePortfolio,
    deletePortfolio,
    getPortfolioById,
  } = usePortfolios();

  const { totalPortfolioValue } = useSelector((state: RootState) => state.portfolio);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState<any>(null);

  useEffect(() => {
    loadPortfolios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPortfolios = async () => {
    try {
      await getPortfolios();
    } catch {
      Alert.alert("Erro", "Não foi possível carregar os portfólios");
    }
  };

  const handleCreatePortfolio = async (name: string, currency: string) => {
    try {
      await createPortfolio({ name, currency });
      setShowCreateModal(false);
      Alert.alert("Sucesso", "Portfólio criado com sucesso!");
    } catch {
      Alert.alert("Erro", "Não foi possível criar o portfólio");
    }
  };

  const handleEditPortfolio = (portfolio: any) => {
    setEditingPortfolio(portfolio);
    setShowEditModal(true);
  };

  const handleUpdatePortfolio = async (name: string, currency: string) => {
    if (!editingPortfolio) return;
    try {
      await updatePortfolio(editingPortfolio.id, { name, currency });
      setShowEditModal(false);
      setEditingPortfolio(null);
      Alert.alert("Sucesso", "Portfólio atualizado com sucesso!");
    } catch {
      Alert.alert("Erro", "Não foi possível atualizar o portfólio");
    }
  };

  const handleDeletePortfolio = (portfolioId: number) => {
    Alert.alert("Confirmar", "Deseja realmente deletar este portfólio?", [
      {
        text: "Cancelar",
        onPress: () => {},
        style: "cancel",
      },
      {
        text: "Deletar",
        onPress: async () => {
          try {
            await deletePortfolio(portfolioId);
            Alert.alert("Sucesso", "Portfólio deletado com sucesso!");
          } catch {
            Alert.alert("Erro", "Não foi possível deletar o portfólio");
          }
        },
        style: "destructive",
      },
    ]);
  };

  const handleSelectPortfolio = async (portfolio: any) => {
    try {
      const portfolioDetails = await getPortfolioById(portfolio.id);
      console.log("Portfólio selecionado:", portfolioDetails);
      router.push({
        pathname: "/(tabs)/[id]",
        params: { id: portfolio.id.toString() },
      });
    } catch {
      Alert.alert("Erro", "Não foi possível carregar os detalhes do portfólio");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image source={require("@/src/assets/images/000_App_Logo_Brain.png")} style={styles.logo} />
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>My Portfolios</Text>
          </View>
        </View>

        <View style={[styles.totalValueCard, { backgroundColor: colors.cardBackground }]}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total Portfolio Value</Text>
          <Text style={[styles.totalValue, { color: colors.textPrimary }]}>
            ${totalPortfolioValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
        </View>

        <View style={styles.portfoliosSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Your Portfolios</Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowCreateModal(true)}
            >
              <Ionicons name="add" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Carregando portfólios...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={48} color={colors.primary} />
              <Text style={[styles.errorText, { color: colors.textPrimary }]}>{error}</Text>
              <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: colors.primary }]}
                onPress={loadPortfolios}
              >
                <Text style={styles.retryButtonText}>Tentar Novamente</Text>
              </TouchableOpacity>
            </View>
          ) : portfolios.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="briefcase-outline" size={64} color={colors.textSecondary} opacity={0.5} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Nenhum portfólio criado ainda</Text>
              <TouchableOpacity
                style={[styles.createButton, { backgroundColor: colors.primary }]}
                onPress={() => setShowCreateModal(true)}
              >
                <Text style={styles.createButtonText}>Criar Primeiro Portfólio</Text>
              </TouchableOpacity>
            </View>
          ) : (
            portfolios.map((portfolio) => (
              <TouchableOpacity
                key={portfolio.id}
                style={[styles.portfolioItemContainer, { backgroundColor: colors.cardBackground }]}
                onPress={() => handleSelectPortfolio(portfolio)}
                activeOpacity={0.8}
              >
                <View style={styles.portfolioItemContent}>
                  <View style={styles.portfolioItemMain}>
                    <View style={styles.portfolioInfo}>
                      <Text style={[styles.portfolioName, { color: colors.textPrimary }]}>{portfolio.name}</Text>
                      <Text style={[styles.portfolioCurrency, { color: colors.textSecondary }]}>
                        {portfolio.currency} • {portfolio.createdAt}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.portfolioActions}>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: colors.primary + "20" }]}
                      onPress={() => handleEditPortfolio(portfolio)}
                    >
                      <Ionicons name="pencil" size={18} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: "#FF6B6B20" }]}
                      onPress={() => handleDeletePortfolio(portfolio.id)}
                    >
                      <Ionicons name="trash" size={18} color="#FF6B6B" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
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
          <Ionicons name="briefcase-outline" size={24} color={colors.textSecondary} />
          <Text style={[styles.navText, { color: colors.textSecondary }]}>Portfolio</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/(tabs)/settings")}>
          <Ionicons name="settings-outline" size={24} color={colors.textSecondary} />
          <Text style={[styles.navText, { color: colors.textSecondary }]}>Settings</Text>
        </TouchableOpacity>
      </View>

      <CreatePortfolioModal
        visible={showCreateModal}
        loading={loading}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreatePortfolio}
      />

      <EditPortfolioModal
        visible={showEditModal}
        loading={loading}
        portfolio={editingPortfolio}
        onClose={() => {
          setShowEditModal(false);
          setEditingPortfolio(null);
        }}
        onUpdate={handleUpdatePortfolio}
      />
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
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  avatarButton: {
    width: 35,
    height: 35,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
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
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 120,
    marginBottom: Spacing.md,
    gap: 4,
  },
  chartBar: {
    flex: 1,
    borderRadius: 2,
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
  portfoliosSection: {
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
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing.xxl,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 14,
  },
  errorContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing.xxl,
  },
  errorText: {
    marginTop: Spacing.md,
    fontSize: 14,
    marginHorizontal: Spacing.lg,
    textAlign: "center",
  },
  retryButton: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  retryButtonText: {
    color: "#FFF",
    fontWeight: "600",
  },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    marginTop: Spacing.md,
    fontSize: 16,
    marginHorizontal: Spacing.lg,
    textAlign: "center",
  },
  createButton: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  createButtonText: {
    color: "#FFF",
    fontWeight: "600",
  },
  portfolioItemContainer: {
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  portfolioItemContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  portfolioItemMain: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  portfolioInfo: {
    flex: 1,
  },
  portfolioName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  portfolioCurrency: {
    fontSize: 12,
  },
  portfolioActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginLeft: Spacing.md,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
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
  logo: {
    width: 35,
    height: 40,
    marginTop: 3,
  },
});
