import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  requestPermissions,
  scheduleDailyNewsReminders,
  setupNotificationHandler,
} from "./utils/notifications";

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    setupNotificationHandler();

    const initNotifications = async () => {
      const granted = await requestPermissions();
      if (granted) {
        await scheduleDailyNewsReminders();
      }
    };

    initNotifications();

    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;

        const articleUrl = data.url as string | undefined;
        const type = data.type as string | undefined;

        if (articleUrl) {
          router.push({
            pathname: "/details",
            params: { url: articleUrl },
          });
        } else if (type === "digest") {
          router.replace("/(tabs)");
        }
      },
    );

    return () => subscription.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View style={{ flex: 1 }}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="details" options={{ headerShown: false }} />
            <Stack.Screen
              name="settings"
              options={{
                headerShown: false,
                presentation: "transparentModal", // CHANGE THIS
                contentStyle: { backgroundColor: "transparent" },
              }}
            />
          </Stack>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  adWrapper: {
    backgroundColor: "#fff",
    borderTopWidth: 0.5,
    borderTopColor: "#ccc",
  },
  placeholderAd: {
    height: 50,
    backgroundColor: "#f9f9f9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  adText: {
    fontSize: 12,
    color: "#666",
  },
});
