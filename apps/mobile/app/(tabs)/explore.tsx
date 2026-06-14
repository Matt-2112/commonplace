import { FlatList, View, Text, Pressable } from "react-native";
import { trpc } from "@/lib/trpc";
import { Avatar } from "@commonplace/ui";

export default function ExploreScreen() {
  const { data, isLoading } = trpc.users.publicList.useQuery({ limit: 20 });
  const users = data?.items ?? [];

  return (
    <FlatList
      className="bg-parchment-50"
      data={users}
      keyExtractor={(item) => item.id}
      contentContainerClassName="p-4 gap-3"
      ListEmptyComponent={
        isLoading ? (
          <Text className="text-center text-gray-400 mt-8">Loading…</Text>
        ) : (
          <Text className="text-center text-gray-400 mt-8">No public users yet.</Text>
        )
      }
      renderItem={({ item }) => (
        <Pressable className="bg-white border border-gray-200 rounded-xl p-4 flex-row gap-3 active:opacity-80">
          <Avatar name={item.displayName} url={item.avatarUrl} size="md" />
          <View className="flex-1">
            <Text className="font-semibold text-gray-900">{item.displayName}</Text>
            <Text className="text-sm text-gray-500">@{item.username}</Text>
            {item.bio ? (
              <Text className="text-sm text-gray-600 mt-1" numberOfLines={2}>
                {item.bio}
              </Text>
            ) : null}
            <Text className="text-xs text-gray-400 mt-1">
              {item._count.entries} entries · {item._count.followers} followers
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}
