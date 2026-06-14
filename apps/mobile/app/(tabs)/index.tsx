import { FlatList, View, Text, Pressable, Modal, TextInput, Alert } from "react-native";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { EntryCard } from "@commonplace/ui";

export default function DashboardScreen() {
  const utils = trpc.useUtils();
  const [showAdd, setShowAdd] = useState(false);
  const [content, setContent] = useState("");
  const [attribution, setAttribution] = useState("");

  const { data, isLoading } = trpc.entries.list.useQuery({ limit: 20 });
  const createEntry = trpc.entries.create.useMutation({
    onSuccess: () => {
      void utils.entries.list.invalidate();
      setContent("");
      setAttribution("");
      setShowAdd(false);
    },
    onError: (err) => Alert.alert("Error", err.message),
  });

  const entries = data?.items ?? [];

  return (
    <View className="flex-1 bg-parchment-50">
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        contentContainerClassName="p-4 gap-3"
        ListEmptyComponent={
          isLoading ? (
            <Text className="text-center text-gray-400 mt-8">Loading…</Text>
          ) : (
            <Text className="text-center text-gray-400 mt-8">
              No entries yet. Tap + to add your first one.
            </Text>
          )
        }
        renderItem={({ item }) => (
          <EntryCard
            content={item.content}
            attribution={item.attribution}
            kind={item.kind}
            tags={item.tags}
            isPublic={item.isPublic}
          />
        )}
      />

      <Pressable
        onPress={() => setShowAdd(true)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-brand-600 rounded-full items-center justify-center shadow-lg active:opacity-80"
      >
        <Text className="text-white text-3xl leading-none font-light">+</Text>
      </Pressable>

      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet">
        <View className="flex-1 bg-white p-6">
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-xl font-semibold text-gray-900">New entry</Text>
            <Pressable onPress={() => setShowAdd(false)}>
              <Text className="text-brand-600 font-medium">Cancel</Text>
            </Pressable>
          </View>

          <Text className="text-sm font-medium text-gray-700 mb-1">Content</Text>
          <TextInput
            value={content}
            onChangeText={setContent}
            multiline
            numberOfLines={4}
            placeholder="Enter your quote, proverb, or wisdom…"
            className="border border-gray-300 rounded-xl px-4 py-3 text-base mb-4 min-h-[100px]"
            placeholderTextColor="#9ca3af"
            textAlignVertical="top"
          />

          <Text className="text-sm font-medium text-gray-700 mb-1">Attribution</Text>
          <TextInput
            value={attribution}
            onChangeText={setAttribution}
            placeholder="Author, book, source…"
            className="border border-gray-300 rounded-xl px-4 py-3 text-base mb-6"
            placeholderTextColor="#9ca3af"
          />

          <Pressable
            onPress={() =>
              createEntry.mutate({
                content,
                attribution: attribution || undefined,
                kind: "QUOTE",
                tags: [],
                isPublic: false,
              })
            }
            disabled={createEntry.isPending || !content.trim()}
            className="bg-brand-600 rounded-xl py-3.5 items-center active:opacity-80 disabled:opacity-50"
          >
            <Text className="text-white font-semibold text-base">
              {createEntry.isPending ? "Saving…" : "Save entry"}
            </Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}
