import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { BorderRadius, Colors, Spacing } from "@/src/constants/theme";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";
import { loginUser, registerUser } from "../store/slices/authSlice";

type TabType = "login" | "register";

const ANDROID = Platform.OS === "android";

const SOCIAL_ICON_SIZE = 20;

export default function AuthScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"] as any;
  const router = useRouter();
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState<TabType>("login");
  const [rememberMe, setRememberMe] = useState(false);

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form
  const [registerFullName, setRegisterFullName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const handleLogin = async () => {
    if (!loginEmail || !loginPassword) {
      if (ANDROID) {
        ToastAndroid.show("Por favor, preencha todos os campos", ToastAndroid.SHORT);
      }
      return;
    }
    try {
      const result = await dispatch(loginUser({ email: loginEmail, password: loginPassword }) as any);
      if (result.type === "auth/login/rejected") {
        if (ANDROID) {
          ToastAndroid.show((result.payload as string) || "Falha no login", ToastAndroid.SHORT);
        }
      } else if (result.type === "auth/login/fulfilled") {
        // Login bem-sucedido, navega para a tela de portfólios
        router.replace("/(tabs)/portfolio");
      }
    } catch {
      if (ANDROID) {
        ToastAndroid.show("Falha no login", ToastAndroid.SHORT);
      }
    }
  };

  const handleRegister = async () => {
    if (!acceptTerms) {
      if (ANDROID) {
        ToastAndroid.show("Você deve aceitar os Termos e Condições", ToastAndroid.SHORT);
      }
      return;
    }
    if (registerPassword !== registerConfirmPassword) {
      if (ANDROID) {
        ToastAndroid.show("As senhas não coincidem", ToastAndroid.SHORT);
      }
      return;
    }
    if (!registerFullName || !registerEmail || !registerPassword) {
      if (ANDROID) {
        ToastAndroid.show("Por favor, preencha todos os campos", ToastAndroid.SHORT);
      }
      return;
    }
    try {
      const result = await dispatch(
        registerUser({ name: registerFullName, email: registerEmail, password: registerPassword }) as any
      );
      if (result.type === "auth/register/rejected") {
        if (ANDROID) {
          ToastAndroid.show((result.payload as string) || "Falha no registro", ToastAndroid.SHORT);
        }
      } else if (result.type === "auth/register/fulfilled") {
        router.replace("/(tabs)/portfolio");
      }
    } catch {
      if (ANDROID) {
        ToastAndroid.show("Falha no registro", ToastAndroid.SHORT);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar style="light" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Logo and Title */}
        <View style={styles.header}>
          <ImageBackground
            source={require("@/src/assets/images/001_App_Logo_Invest.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "login" && styles.activeTab]}
            onPress={() => setActiveTab("login")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "login" ? { color: colors.textPrimary } : { color: colors.textSecondary },
              ]}
            >
              LOGIN
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "register" && styles.activeTab]}
            onPress={() => setActiveTab("register")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "register" ? { color: colors.textPrimary } : { color: colors.textSecondary },
              ]}
            >
              CADASTRAR
            </Text>
          </TouchableOpacity>
        </View>

        {/* Forms */}
        <View style={styles.formContainer}>
          {activeTab === "login" ? (
            <>
              <Input
                icon="mail-outline"
                placeholder="Email"
                value={loginEmail}
                onChangeText={setLoginEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Input
                icon="lock-closed-outline"
                placeholder="Senha"
                value={loginPassword}
                onChangeText={setLoginPassword}
                secureTextEntry
              />

              <View style={styles.rememberRow}>
                <TouchableOpacity style={styles.checkbox} onPress={() => setRememberMe(!rememberMe)}>
                  <View
                    style={[
                      styles.checkboxBox,
                      { borderColor: colors.textSecondary },
                      rememberMe && { backgroundColor: colors.primary },
                    ]}
                  >
                    {rememberMe && <Ionicons name="checkmark" size={16} color="#fff" />}
                  </View>
                  <Text style={[styles.checkboxText, { color: colors.textSecondary }]}>Lembrar-me</Text>
                </TouchableOpacity>

                <TouchableOpacity>
                  <Text style={[styles.forgotText, { color: colors.textSecondary }]}>Esqueceu a senha?</Text>
                </TouchableOpacity>
              </View>

              <Button title="ENTRAR" onPress={handleLogin} />
            </>
          ) : (
            <>
              <Input
                icon="person-outline"
                placeholder="Nome Completo"
                value={registerFullName}
                onChangeText={setRegisterFullName}
              />

              <Input
                icon="mail-outline"
                placeholder="Email"
                value={registerEmail}
                onChangeText={setRegisterEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Input
                icon="lock-closed-outline"
                placeholder="Senha"
                value={registerPassword}
                onChangeText={setRegisterPassword}
                secureTextEntry
              />

              <Input
                icon="lock-closed-outline"
                placeholder="Confirmar Senha"
                value={registerConfirmPassword}
                onChangeText={setRegisterConfirmPassword}
                secureTextEntry
              />

              <TouchableOpacity style={styles.checkbox} onPress={() => setAcceptTerms(!acceptTerms)}>
                <View
                  style={[
                    styles.checkboxBox,
                    { borderColor: colors.textSecondary },
                    acceptTerms && { backgroundColor: colors.primary },
                  ]}
                >
                  {acceptTerms && <Ionicons name="checkmark" size={16} color="#fff" />}
                </View>
                <Text style={[styles.checkboxText, { color: colors.textSecondary }]}>
                  Eu concordo com os <Text style={{ color: colors.primary }}>Termos e Condições</Text>
                </Text>
              </TouchableOpacity>

              <Button title="CADASTRAR" onPress={handleRegister} style={{ marginTop: Spacing.md }} />
            </>
          )}
        </View>

        {/* Social Login */}
        <View style={styles.socialContainer}>
          <Text style={[styles.socialText, { color: colors.textSecondary }]}>Ou conecte-se com:</Text>

          <View style={styles.socialButtons}>
            <TouchableOpacity style={[styles.socialButton, { backgroundColor: colors.cardBackground }]}>
              <Ionicons name="logo-google" size={SOCIAL_ICON_SIZE} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.socialButton, { backgroundColor: colors.cardBackground }]}>
              <Ionicons name="logo-github" size={SOCIAL_ICON_SIZE} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.socialButton, { backgroundColor: colors.cardBackground }]}>
              <Ionicons name="logo-apple" size={SOCIAL_ICON_SIZE} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.socialButton, { backgroundColor: colors.cardBackground }]}>
              <Ionicons name="logo-facebook" size={SOCIAL_ICON_SIZE} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxl * 2,
    paddingBottom: Spacing.xl,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  logo: {
    width: 400,
    height: 250,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    marginTop: Spacing.xs,
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: "center",
    borderRadius: BorderRadius.md,
  },
  activeTab: {
    backgroundColor: "#4FC3F7",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 1,
  },
  formContainer: {
    marginBottom: Spacing.lg,
  },
  rememberRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  checkbox: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    marginRight: Spacing.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxText: {
    fontSize: 14,
  },
  forgotText: {
    fontSize: 14,
  },
  socialContainer: {
    alignItems: "center",
    marginTop: Spacing.md,
  },
  socialText: {
    fontSize: 14,
    marginBottom: Spacing.md,
  },
  socialButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  socialButton: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
  },
});
