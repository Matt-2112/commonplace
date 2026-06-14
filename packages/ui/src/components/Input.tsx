import { View, Text, TextInput, type TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, ...props }: InputProps) {
  return (
    <View className="gap-1">
      {label ? <Text className="text-sm font-medium text-gray-700">{label}</Text> : null}
      <TextInput
        {...props}
        className={`border rounded-xl px-4 py-3 text-base text-gray-900 bg-white ${
          error ? "border-red-400" : "border-gray-300"
        } focus:border-brand-500`}
        placeholderTextColor="#9ca3af"
      />
      {error ? <Text className="text-sm text-red-600">{error}</Text> : null}
      {hint && !error ? <Text className="text-sm text-gray-500">{hint}</Text> : null}
    </View>
  );
}
