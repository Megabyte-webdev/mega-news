import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import {
  requestPermissions,
  scheduleDailyNewsReminders,
} from "./utils/notifications";

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    // 1. Initialize Permissions and Scheduling
    const initNotifications = async () => {
      const granted = await requestPermissions();
      if (granted) {
        await scheduleDailyNewsReminders();
      }
    };
    initNotifications();

    // 2. Handle Notification Taps (Deep Linking)
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;

        // Type casting 'data.url' to string to satisfy the router
        const articleUrl = data.url as string | undefined;
        const type = data.type as string | undefined;

        if (articleUrl) {
          router.push({
            pathname: "/details",
            params: { url: articleUrl }, // TS is happy now because articleUrl is a string
          });
        } else if (type === "digest") {
          router.replace("/(tabs)");
        }
      },
    );

    // Cleanup the listener when the app unmounts
    return () => subscription.remove();
  }, []);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="details"
        options={{
          presentation: "card",
          headerTitle: "Article",
          headerBackTitle: "Back",
        }}
      />
    </Stack>
  );
}
