import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { replace as navReplace } from "../navigation/navigation";
import { API_TIMEOUT, getApiBaseUrl } from "./config";

const BASE_URL = getApiBaseUrl();
console.log(`[api] Base URL configurada: ${BASE_URL}`);

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: API_TIMEOUT,
});

type RetryableRequestConfig = AxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string> | null = null;
let logoutPromise: Promise<void> | null = null;

function isRefreshRequest(config?: AxiosRequestConfig) {
  return Boolean(config?.url && config.url.includes("/auth/refresh"));
}

function isPublicAuthRequest(config?: AxiosRequestConfig) {
  if (!config?.url) return false;
  return config.url.includes("/auth/login") || config.url.includes("/auth/register");
}

function getStore() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { store } = require("../store");
  return store;
}

async function ensureLogout() {
  if (!logoutPromise) {
    const store = getStore();
    logoutPromise = (async () => {
      store.dispatch({ type: "auth/logout" });
      const defaultHeaders = api.defaults.headers.common as any;
      if (typeof defaultHeaders.delete === "function") {
        defaultHeaders.delete("Authorization");
      } else if (typeof defaultHeaders.set === "function") {
        defaultHeaders.set("Authorization", undefined);
      } else {
        delete (defaultHeaders as Record<string, unknown>).Authorization;
      }
      try {
        navReplace("/(auth)");
      } catch (e) {
        console.log("Navigation replace failed during logout", e);
      }
    })().finally(() => {
      logoutPromise = null;
    });
  }

  return logoutPromise;
}

async function refreshTokens(): Promise<string> {
  const store = getStore();
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { refreshAccessToken } = require("../store/slices/authSlice");
  const result = await store.dispatch(refreshAccessToken()).unwrap();

  const accessToken = result?.accessToken;
  if (!accessToken) {
    throw new Error("Refresh response missing access token");
  }

  const defaultHeaders = api.defaults.headers.common as any;
  if (typeof defaultHeaders.set === "function") {
    defaultHeaders.set("Authorization", `Bearer ${accessToken}`);
  } else {
    defaultHeaders.Authorization = `Bearer ${accessToken}`;
  }

  return accessToken;
}

function queueRefresh() {
  if (!refreshPromise) {
    refreshPromise = refreshTokens().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

api.interceptors.request.use(async (config) => {
  config.headers = config.headers ?? {};

  if (!isRefreshRequest(config) && !isPublicAuthRequest(config)) {
    try {
      const store = getStore();
      let token = store.getState().auth?.accessToken as string | null;

      if (!token) {
        token = await AsyncStorage.getItem("accessToken");
        if (token) console.log("[api] accessToken loaded from AsyncStorage");
      }

      const headers = config.headers as any;
      const hasAuthorizationHeader =
        Boolean(headers.Authorization ?? headers.authorization) ||
        (typeof headers.has === "function" && headers.has("Authorization"));

      if (token && !hasAuthorizationHeader) {
        if (typeof headers.set === "function") {
          headers.set("Authorization", `Bearer ${token}`);
        } else {
          headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (err: any) {
      console.log("[api] request interceptor: store not ready yet", err?.message ?? err);
    }
  }

  console.log(`[api] Request -> ${config.method?.toUpperCase() ?? "METHOD"} ${config.url}`);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError & { config?: RetryableRequestConfig }) => {
    const originalRequest = error.config;
    if (!originalRequest) return Promise.reject(error);

    const status = error.response?.status;

    if (status !== 401) {
      return Promise.reject(error);
    }

    if (isRefreshRequest(originalRequest)) {
      console.log("[api] 401 received from refresh endpoint -> forcing logout");
      await ensureLogout();
      return Promise.reject(error);
    }

    if (isPublicAuthRequest(originalRequest)) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      console.log("[api] 401 received -> attempting token refresh");
      const accessToken = await queueRefresh();

      if (!accessToken) {
        throw new Error("Failed to refresh access token");
      }

      originalRequest.headers = originalRequest.headers ?? {};
      const headers = originalRequest.headers as any;
      if (typeof headers.set === "function") {
        headers.set("Authorization", `Bearer ${accessToken}`);
      } else {
        headers.Authorization = `Bearer ${accessToken}`;
      }

      console.log(`[api] Retrying original request ${originalRequest.url}`);
      return api.request(originalRequest);
    } catch (refreshErr) {
      console.log("[api] Unable to refresh token -> forcing logout");
      await ensureLogout();
      return Promise.reject(refreshErr);
    }
  }
);
