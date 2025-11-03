import { Platform } from "react-native";

// ALTERE AQUI para o IP da sua máquina se estiver usando dispositivo físico
const DEV_IP = "192.168.1.10";
const DEV_PORT = 3000;

const ANDROID = Platform.OS === "android";
const IOS = Platform.OS === "ios";

/**
 * Configuração da API
 *
 * Configure o endereço do seu backend aqui:
 * - Para desenvolvimento web: use localhost
 * - Para emulador Android: use 10.0.2.2
 * - Para iOS simulator: use localhost
 * - Para dispositivo físico: use o IP da sua máquina (ex: 192.168.1.10)
 */
export const getApiBaseUrl = (): string => {
  if (ANDROID) return `http://10.0.2.2:${DEV_PORT}`;

  if (IOS) return `http://localhost:${DEV_PORT}`;

  return `http://localhost:${DEV_PORT}`;
};

// Para usar em dispositivo físico, use este:
export const getApiBaseUrlPhysicalDevice = (): string => {
  return `http://${DEV_IP}:${DEV_PORT}`;
};

export const API_TIMEOUT = 10000;
