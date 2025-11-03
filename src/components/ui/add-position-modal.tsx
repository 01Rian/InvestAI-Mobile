import { MarketQuote } from "@/src/api/market";
import type { Portfolio } from "@/src/api/portfolios";
import { createPosition, getPortfolios /* types re-exported */ } from "@/src/api/portfolios";
import { Spacing } from "@/src/constants/theme";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Modal, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";

interface AddPositionModalProps {
  visible: boolean;
  quote?: MarketQuote | null;
  onClose: () => void;
  onCreated?: () => void;
}

export default function AddPositionModal({ visible, quote, onClose, onCreated }: AddPositionModalProps) {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [selectedPortfolio, setSelectedPortfolio] = useState<number | null>(null);
  const [quantity, setQuantity] = useState<string>("1");
  const [useMarketPrice, setUseMarketPrice] = useState(true);
  const [manualPrice, setManualPrice] = useState<string>("");

  useEffect(() => {
    if (visible) fetchPortfolios();
  }, [visible]);

  useEffect(() => {
    if (quote) setManualPrice(String(quote.currentPrice ?? ""));
  }, [quote]);

  const fetchPortfolios = async () => {
    setLoading(true);
    try {
      const res = await getPortfolios();
      setPortfolios(res ?? []);
      if (res && res.length > 0) setSelectedPortfolio(res[0].id);
    } catch (err) {
      console.log("fetch portfolios error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!selectedPortfolio) return;
    const qty = Number(quantity);
    if (!qty || qty <= 0) return;

    setCreating(true);
    try {
      const body = {
        symbol: quote?.symbol ?? "",
        quantity: qty,
        currency: "USD",
        date: new Date().toISOString(),
        name: quote ? quote.symbol : undefined,
        type: "STOCK",
        useMarketPrice: !!useMarketPrice,
        price: useMarketPrice ? undefined : Number(manualPrice) || undefined,
      } as any;

      await createPosition(selectedPortfolio, body);
      onCreated?.();
      onClose();
    } catch (err) {
      console.log("create position error", err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container]}>
        <View style={[styles.content]}>
          <Text style={styles.title}>Add Position</Text>

          {quote ? (
            <View style={{ marginBottom: Spacing.md }}>
              <Text style={styles.label}>Symbol: {quote.symbol}</Text>
              <Text style={styles.label}>Price: ${quote.currentPrice.toFixed(2)}</Text>
              <Text style={styles.label}>
                Change: ${quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
              </Text>
              <Text style={styles.label}>
                High / Low: ${quote.highPrice ?? "-"} / ${quote.lowPrice ?? "-"}
              </Text>
            </View>
          ) : (
            <Text style={styles.label}>No quote available</Text>
          )}

          <Text style={styles.sectionTitle}>Select Portfolio</Text>
          {loading && <ActivityIndicator />}
          {!loading &&
            portfolios.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[styles.portfolioItem, selectedPortfolio === p.id ? styles.portfolioSelected : {}]}
                onPress={() => setSelectedPortfolio(p.id)}
              >
                <Text style={styles.portfolioText}>
                  {p.name} ({p.currency})
                </Text>
              </TouchableOpacity>
            ))}

          <View style={styles.row}>
            <Text style={styles.label}>Use market price</Text>
            <Switch value={useMarketPrice} onValueChange={setUseMarketPrice} />
          </View>

          {!useMarketPrice && (
            <View>
              <Text style={styles.label}>Manual Price</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={manualPrice}
                onChangeText={setManualPrice}
              />
            </View>
          )}

          <Text style={styles.label}>Quantity</Text>
          <TextInput style={styles.input} keyboardType="numeric" value={quantity} onChangeText={setQuantity} />

          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose} disabled={creating}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.confirmButton]} onPress={handleCreate} disabled={creating}>
              {creating ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Add</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "flex-end", padding: 16 },
  content: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, backgroundColor: "#111" },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 12, color: "#FFF" },
  label: { color: "#DDD", marginBottom: 6 },
  sectionTitle: { color: "#FFF", fontWeight: "600", marginTop: 8, marginBottom: 8 },
  portfolioItem: { padding: 12, borderRadius: 8, backgroundColor: "#222", marginBottom: 8 },
  portfolioSelected: { borderWidth: 1, borderColor: "#3b82f6" },
  portfolioText: { color: "#FFF" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 8 },
  input: { borderWidth: 1, borderColor: "#333", borderRadius: 8, padding: 10, color: "#FFF", backgroundColor: "#000" },
  buttonRow: { flexDirection: "row", gap: 12, marginTop: 12 },
  button: { flex: 1, padding: 12, borderRadius: 8, alignItems: "center" },
  cancelButton: { backgroundColor: "#444" },
  confirmButton: { backgroundColor: "#3b82f6" },
  buttonText: { color: "#FFF", fontWeight: "600" },
});
