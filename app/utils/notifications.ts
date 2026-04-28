import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Configure how notifications behave when the app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Request notification permissions and setup Android channels
 */
export const requestPermissions = async (): Promise<boolean> => {
  const { status } = await Notifications.requestPermissionsAsync();

  if (Platform.OS === "android" && status === "granted") {
    await Notifications.setNotificationChannelAsync("breaking-news", {
      name: "Breaking News",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#007AFF",
    });
  }

  return status === "granted";
};

/**
 * Schedules the Daily Morning Digest (8:00 AM)
 */
export const scheduleDailyNewsReminders = async () => {
  // Clear existing to avoid duplicates
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Nigeria Daily Digest 🇳🇬",
      body: "Good morning! Stay informed with today's top stories.",
      data: { type: "digest" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 0,
    },
  });
};

/**
 * Sends an immediate alert when an article is saved
 */
export const sendInstantSaveAlert = async (
  articleTitle: string,
  url: string,
) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Story Bookmarked 📖",
      body: `Successfully saved: ${articleTitle.substring(0, 40)}...`,
      data: { url }, // This URL is used by the listener to deep-link
    },
    trigger: {
      channelId: "breaking-news",
      seconds: 1,
    } as Notifications.NotificationTriggerInput,
  });
};

export const cancelNewsReminders = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};
