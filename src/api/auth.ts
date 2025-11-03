import { api } from "./client";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  password: string;
  email: string;
}

export const login = async (credentials: LoginCredentials) => {
  const res = await api.post("/api/v1/auth/login", credentials);
  return res.data;
};

export const register = async (data: RegisterData) => {
  const res = await api.post("/api/v1/auth/register", data);
  return res.data;
};

export const refresh = async (refreshToken: string) => {
  const res = await api.post("/api/v1/auth/refresh", null, {
    headers: {
      "x-refresh-token": refreshToken,
    },
  });
  return res.data;
};
