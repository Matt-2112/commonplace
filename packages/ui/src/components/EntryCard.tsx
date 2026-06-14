import { View, Text, Pressable } from "react-native";

interface EntryCardProps {
  content: string;
  attribution?: string | null;
  kind: string;
  tags?: string[];
  isPublic?: boolean;
  onPress?: () => void;
}

const KIND_COLORS: Record<string, string> = {
  QUOTE: "bg-brand-100 text-brand-800",
  PROVERB: "bg-parchment-100 text-parchment-800",
  APHORISM: "bg-emerald-100 text-emerald-800",
  NOTE: "bg-sky-100 text-sky-800",
  LINK: "bg-orange-100 text-orange-800",
};

export function EntryCard({ content, attribution, kind, tags = [], isPublic, onPress }: EntryCardProps) {
  const kindStyle = KIND_COLORS[kind] ?? "bg-gray-100 text-gray-800";

  return (
    <Pressable
      onPress={onPress}
      className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 active:opacity-80"
    >
      <View className="flex-row items-center justify-between mb-2">
        <View className={`rounded-full px-2 py-0.5 ${kindStyle.split(" ")[0]}`}>
          <Text className={`text-xs font-medium ${kindStyle.split(" ")[1]}`}>
            {kind.charAt(0) + kind.slice(1).toLowerCase()}
          </Text>
        </View>
        {isPublic && (
          <View className="bg-green-100 rounded-full px-2 py-0.5">
            <Text className="text-xs text-green-700">Public</Text>
          </View>
        )}
      </View>

      <Text className="text-base text-gray-900 leading-relaxed font-serif">{content}</Text>

      {attribution ? (
        <Text className="mt-2 text-sm text-gray-500 italic">— {attribution}</Text>
      ) : null}

      {tags.length > 0 && (
        <View className="flex-row flex-wrap gap-1 mt-3">
          {tags.map((tag) => (
            <View key={tag} className="bg-gray-100 rounded-full px-2 py-0.5">
              <Text className="text-xs text-gray-600">#{tag}</Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}
