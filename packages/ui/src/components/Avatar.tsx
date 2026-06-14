import { View, Text, Image } from "react-native";

interface AvatarProps {
  url?: string | null;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_CLASSES = {
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-14 h-14",
  xl: "w-20 h-20",
};

const TEXT_CLASSES = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-lg",
  xl: "text-2xl",
};

export function Avatar({ url, name, size = "md" }: AvatarProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        className={`${SIZE_CLASSES[size]} rounded-full bg-gray-200`}
        accessibilityLabel={name}
      />
    );
  }

  return (
    <View className={`${SIZE_CLASSES[size]} rounded-full bg-brand-600 items-center justify-center`}>
      <Text className={`${TEXT_CLASSES[size]} font-semibold text-white`}>{initials}</Text>
    </View>
  );
}
