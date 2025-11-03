import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Redirect, Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

import { useAuth } from "@/src/hooks/use-auth";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import { setRouter } from "@/src/navigation/navigation";
import { useEffect } from "react";
import { persistor, store } from "../store";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  useEffect(() => {
    setRouter(router);
  }, [router]);

  return (
    <Provider store={store}>
      <PersistGate
        loading={
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" />
          </View>
        }
        persistor={persistor}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
            <InitialRouteRedirect />
            <Slot />
            <StatusBar style="auto" />
          </ThemeProvider>
        </GestureHandlerRootView>
      </PersistGate>
    </Provider>
  );
}

function InitialRouteRedirect() {
  const segments = useSegments();
  const { isAuthenticated, isReady } = useAuth();

  const segLen = (segments as unknown as string[]).length;
  if (segLen !== 0) return null;

  if (!isReady) {
    return (
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return isAuthenticated ? <Redirect href="/(tabs)/portfolio" /> : <Redirect href="/(auth)" />;
}
