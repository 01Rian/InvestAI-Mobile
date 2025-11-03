import { useTheme } from "@react-navigation/native";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface CreatePortfolioModalProps {
  visible: boolean;
  loading: boolean;
  onClose: () => void;
  onCreate: (name: string, currency: string) => void;
}

export const CreatePortfolioModal: React.FC<CreatePortfolioModalProps> = ({ visible, loading, onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("BRL");
  const { colors } = useTheme();

  const handleCreate = () => {
    if (!name.trim()) {
      Alert.alert("Erro", "Nome do portfólio é obrigatório");
      return;
    }

    onCreate(name, currency);
    setName("");
    setCurrency("BRL");
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.card,
          },
        ]}
      >
        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.text }]}>Novo Portfólio</Text>

          <Text style={[styles.label, { color: colors.text }]}>Nome</Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: colors.border,
                color: colors.text,
                backgroundColor: colors.background,
              },
            ]}
            placeholder="Ex: Meu Portfólio Principal"
            placeholderTextColor={colors.border}
            value={name}
            onChangeText={setName}
            editable={!loading}
          />

          <Text style={[styles.label, { color: colors.text }]}>Moeda</Text>
          <View style={styles.currencyContainer}>
            {["BRL", "USD", "EUR"].map((curr) => (
              <TouchableOpacity
                key={curr}
                style={[
                  styles.currencyButton,
                  {
                    backgroundColor: currency === curr ? colors.primary : colors.background,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setCurrency(curr)}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.currencyText,
                    {
                      color: currency === curr ? "#FFF" : colors.text,
                    },
                  ]}
                >
                  {curr}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={[styles.buttonText, { color: colors.text }]}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={handleCreate}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Criar</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 16,
  },
  content: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 14,
  },
  currencyContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  currencyButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  currencyText: {
    fontSize: 14,
    fontWeight: "600",
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFF",
  },
});
