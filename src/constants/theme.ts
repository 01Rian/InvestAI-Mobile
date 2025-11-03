import { Platform } from "react-native";

const tintColorLight = "#0a7ea4";
const tintColorDark = "#fff";

export type ThemeName = "light" | "dark";

type ThemeColors = {
  text: string;
  background: string;
  tint: string;
  icon: string;
  tabIconDefault: string;
  tabIconSelected: string;
  primary: string;
  primaryGradientStart: string;
  primaryGradientEnd: string;
  secondary: string;
  cardBackground: string;
  inputBackground: string;
  inputBorder: string;
  textPrimary: string;
  textSecondary: string;
  textPlaceholder: string;
};

export const Colors: Record<ThemeName, ThemeColors> = {
  light: {
    text: "#11181C",
    background: "#fff",
    tint: tintColorLight,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,

    primary: "#4FC3F7",
    primaryGradientStart: "#4FC3F7",
    primaryGradientEnd: "#26C6DA",
    secondary: "#00BFA5",
    cardBackground: "#F5F5F5",
    inputBackground: "#FFFFFF",
    inputBorder: "#E0E0E0",
    textPrimary: "#11181C",
    textSecondary: "#687076",
    textPlaceholder: "#9E9E9E",
  },
  dark: {
    text: "#ECEDEE",
    background: "#141c2b",
    tint: tintColorDark,
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,

    primary: "#4FC3F7",
    primaryGradientStart: "#4FC3F7",
    primaryGradientEnd: "#26C6DA",
    secondary: "#00BFA5",
    cardBackground: "#1e2837",
    inputBackground: "#fff",
    inputBorder: "#2a3747",
    textPrimary: "#FFFFFF",
    textSecondary: "#B0BEC5",
    textPlaceholder: "#607D8B",
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};
