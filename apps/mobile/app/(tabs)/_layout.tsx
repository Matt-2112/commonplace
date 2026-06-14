import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#7c3aed",
        tabBarInactiveTintColor: "#9ca3af",
        headerStyle: { backgroundColor: "#faf8f1" },
        headerTitleStyle: { fontFamily: "Georgia", color: "#111827" },
        tabBarStyle: { backgroundColor: "#ffffff", borderTopColor: "#f3f4f6" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Dashboard" }} />
      <Tabs.Screen name="feed" options={{ title: "Feed" }} />
      <Tabs.Screen name="explore" options={{ title: "Explore" }} />
    </Tabs>
  );
}
