import { BorderRadius, Colors, Spacing } from "@/src/constants/theme";
import { useColorScheme } from "@/src/hooks/use-color-scheme";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View } from "react-native";

interface InputProps extends TextInputProps {
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  error?: string;
  containerStyle?: object;
}

export function Input({ icon, iconColor, error, containerStyle, secureTextEntry, ...props }: InputProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"] as any;
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.inputBackground,
            borderColor: error ? "#ef4444" : colors.inputBorder,
          },
        ]}
      >
        {icon && <Ionicons name={icon} size={20} color={iconColor || colors.textSecondary} style={styles.icon} />}
        <TextInput
          style={[styles.input, { color: colors.background }]}
          placeholderTextColor={colors.textPlaceholder}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setIsPasswordVisible(!isPasswordVisible)} style={styles.eyeIcon}>
            <Ionicons
              name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: Spacing.md,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    height: 56,
    backgroundColor: "#fff",
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: "sans",
  },
  eyeIcon: {
    padding: Spacing.xs,
  },
  errorText: {
    color: "#ef4444",
    fontSize: 12,
    marginTop: Spacing.xs,
    marginLeft: Spacing.sm,
  },
});
