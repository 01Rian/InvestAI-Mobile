import { deleteMe, getMe, updateMe } from "@/src/api/users";
import { BorderRadius, Colors, Spacing } from "@/src/constants/theme";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import { logout } from "@/src/store/slices/authSlice";
import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"] as any;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();

  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) loadProfile();
  }, [isFocused]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const user = await getMe();
      setName(user.name ?? "");
      setEmail(user.email ?? "");
    } catch (err: any) {
      console.log("Failed to load profile", err?.message ?? err);
      Alert.alert("Erro", "Não foi possível carregar seus dados. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateMe({ name: name.trim(), email: email.trim() });
      Alert.alert("Sucesso", "Dados atualizados com sucesso");
      await loadProfile();
    } catch (err: any) {
      console.log("Update failed", err?.response ?? err);
      Alert.alert("Erro", err?.response?.data?.message ?? "Não foi possível atualizar");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    try {
      router.replace("/(auth)");
    } catch {}
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Erro", "Preencha todos os campos de senha");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Erro", "A nova senha e a confirmação não coincidem");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Erro", "A nova senha deve ter pelo menos 6 caracteres");
      return;
    }

    setSaving(true);
    try {
      await updateMe({ currentPassword: currentPassword, password: newPassword });
      Alert.alert("Sucesso", "Senha alterada com sucesso");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      console.log("Change password failed", err?.response ?? err);
      Alert.alert("Erro", err?.response?.data?.message ?? "Não foi possível alterar a senha");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert("Confirmar", "Deseja realmente excluir sua conta? Essa ação não pode ser desfeita.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          setLoading(true);
          try {
            await deleteMe();
            Alert.alert("Conta deletada", "Sua conta foi removida.");
            dispatch(logout());
            router.replace("/(auth)");
          } catch (err: any) {
            console.log("Delete failed", err?.response ?? err);
            Alert.alert("Erro", err?.response?.data?.message ?? "Não foi possível excluir a conta");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Settings</Text>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Nome</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={[styles.input, styles.inputBlack]}
              placeholder="Seu nome"
              placeholderTextColor="#888"
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.input, styles.inputBlack]}
              placeholder="seu@email.com"
              placeholderTextColor="#888"
            />

            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.primary }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Salvar</Text>}
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={[styles.logoutButton]} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={18} color={colors.textSecondary} style={{ marginRight: 8 }} />
              <Text style={[styles.logoutText, { color: colors.textPrimary }]}>Logout</Text>
            </TouchableOpacity>

            {/* Change password section */}
            <View style={{ marginTop: Spacing.lg }}>
              <Text style={[styles.label, { color: colors.textSecondary, marginBottom: Spacing.sm }]}>
                Alterar senha
              </Text>
              <TextInput
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                autoCapitalize="none"
                placeholder="Senha atual"
                placeholderTextColor="#888"
                style={[styles.input, styles.inputBlack]}
              />
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                autoCapitalize="none"
                placeholder="Nova senha"
                placeholderTextColor="#888"
                style={[styles.input, styles.inputBlack]}
              />
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoCapitalize="none"
                placeholder="Confirmar nova senha"
                placeholderTextColor="#888"
                style={[styles.input, styles.inputBlack]}
              />
              <TouchableOpacity
                style={[styles.logoutButton, { marginTop: Spacing.sm, justifyContent: "center" }]}
                onPress={handleChangePassword}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={[styles.logoutText, { color: colors.textPrimary }]}>Alterar senha</Text>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.logoutButton, { borderColor: "rgba(255,107,107,0.12)", marginTop: Spacing.md }]}
              onPress={handleDeleteAccount}
            >
              <Ionicons name="trash-outline" size={18} color="#FF6B6B" style={{ marginRight: 8 }} />
              <Text style={[styles.deleteText, { color: "#FF6B6B" }]}>Excluir Conta</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 120 },
  header: { paddingTop: Spacing.xxl + 10, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg },
  title: { fontSize: 28, fontWeight: "700" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: Spacing.xl },
  form: { paddingHorizontal: Spacing.lg, marginTop: Spacing.md },
  label: { fontSize: 13, marginBottom: Spacing.xs, fontWeight: "600" },
  input: { padding: Spacing.md, borderRadius: BorderRadius.md, marginBottom: Spacing.md, fontSize: 16 },
  inputBlack: {
    backgroundColor: "#000",
    color: "#FFF",
    borderWidth: 0,
  },
  saveButton: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    marginTop: Spacing.sm,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  saveText: { color: "#FFF", fontWeight: "600" },
  divider: { height: 1, marginVertical: Spacing.lg, backgroundColor: "rgba(0,0,0,0.06)" },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    marginTop: Spacing.sm,
  },
  logoutText: { fontWeight: "600" },
  deleteButton: { marginTop: Spacing.md, alignItems: "center" },
  deleteText: { color: "#FF6B6B", fontWeight: "700" },
});
