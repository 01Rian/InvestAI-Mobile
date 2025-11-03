import { LoginCredentials, RegisterData } from "@/src/api/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as authApi from "../../api/auth";

interface AuthState {
  user: any | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  loading: false,
  error: null,
};

export const loginUser = createAsyncThunk("auth/login", async (credentials: LoginCredentials, { rejectWithValue }) => {
  try {
    const data = await authApi.login(credentials);

    if (!data || !data.accessToken || !data.refreshToken) {
      console.error("[authSlice] Resposta inválida do backend:", data);
      return rejectWithValue("Resposta inválida do servidor");
    }

    await AsyncStorage.setItem("accessToken", data.accessToken);
    await AsyncStorage.setItem("refreshToken", data.refreshToken);
    return data;
  } catch (error: any) {
    console.error("[authSlice] Login error:", error);
    return rejectWithValue(error.response?.data?.message || "Erro ao fazer login");
  }
});

export const registerUser = createAsyncThunk(
  "auth/register",
  async (credentials: RegisterData, { rejectWithValue }) => {
    try {
      const data = await authApi.register(credentials);
      await AsyncStorage.setItem("accessToken", data.accessToken);
      await AsyncStorage.setItem("refreshToken", data.refreshToken);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao fazer registro");
    }
  }
);

export const refreshAccessToken = createAsyncThunk("auth/refresh", async (_, { getState, rejectWithValue }) => {
  const state: any = getState();
  const refreshToken = state.auth.refreshToken || (await AsyncStorage.getItem("refreshToken"));
  if (!refreshToken) return rejectWithValue("Refresh token não encontrado");
  try {
    const data = await authApi.refresh(refreshToken);
    await AsyncStorage.setItem("accessToken", data.accessToken);
    await AsyncStorage.setItem("refreshToken", data.refreshToken);
    return data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || "Falha ao renovar sessão");
  }
});

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      AsyncStorage.removeItem("accessToken");
      AsyncStorage.removeItem("refreshToken");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
      })
      .addCase(refreshAccessToken.rejected, (state) => {
        state.accessToken = null;
        state.refreshToken = null;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
