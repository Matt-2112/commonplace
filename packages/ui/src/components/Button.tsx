import { Pressable, Text, ActivityIndicator } from "react-native";

interface ButtonProps {
  onPress?: () => void;
  children: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
}

const VARIANT_STYLES = {
  primary: "bg-brand-600 active:bg-brand-700",
  secondary: "bg-white border border-gray-300 active:bg-gray-50",
  ghost: "active:bg-gray-100",
  danger: "bg-red-600 active:bg-red-700",
};

const TEXT_STYLES = {
  primary: "text-white font-semibold",
  secondary: "text-gray-700 font-medium",
  ghost: "text-gray-600 font-medium",
  danger: "text-white font-semibold",
};

const SIZE_STYLES = {
  sm: "px-3 py-1.5 rounded-lg",
  md: "px-4 py-2.5 rounded-xl",
  lg: "px-6 py-3.5 rounded-xl",
};

const TEXT_SIZE_STYLES = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-base",
};

export function Button({
  onPress,
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`flex-row items-center justify-center ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${disabled || loading ? "opacity-50" : ""}`}
    >
      {loading && (
        <ActivityIndicator
          size="small"
          color={variant === "primary" || variant === "danger" ? "white" : "#6d28d9"}
          className="mr-2"
        />
      )}
      <Text className={`${TEXT_STYLES[variant]} ${TEXT_SIZE_STYLES[size]}`}>{children}</Text>
    </Pressable>
  );
}
