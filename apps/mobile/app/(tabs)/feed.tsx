import { FlatList, View, Text } from "react-native";
import { trpc } from "@/lib/trpc";
import { EntryCard, Avatar } from "@commonplace/ui";

export default function FeedScreen() {
  const { data, isLoading, fetchNextPage, hasNextPage } = trpc.social.getFeed.useInfiniteQuery(
    { limit: 20 },
    { getNextPageParam: (page) => page.nextCursor },
  );

  const items = data?.pages.flatMap((p) => p.items) ?? [];

  if (!isLoading && items.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-parchment-50 px-6">
        <Text className="text-xl font-serif font-semibold text-gray-900 mb-2 text-center">
          Your feed is empty
        </Text>
        <Text className="text-gray-500 text-center">
          Follow others on the Explore tab to see their entries here.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      className="bg-parchment-50"
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerClassName="p-4 gap-4"
      onEndReached={() => hasNextPage && fetchNextPage()}
      onEndReachedThreshold={0.5}
      renderItem={({ item }) => (
        <View className="gap-2">
          <View className="flex-row items-center gap-2">
            <Avatar name={item.actor.displayName} url={item.actor.avatarUrl} size="sm" />
            <Text className="text-sm text-gray-600">
              <Text className="font-semibold text-gray-900">@{item.actor.username}</Text>
              {" added an entry"}
            </Text>
          </View>
          {item.subject && (
            <EntryCard
              content={item.subject.content}
              attribution={item.subject.attribution}
              kind={item.subject.kind}
              tags={item.subject.tags}
            />
          )}
        </View>
      )}
    />
  );
}
