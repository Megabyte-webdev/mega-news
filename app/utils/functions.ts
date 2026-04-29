import * as Haptics from "expo-haptics";
import { Share } from "react-native";

const PLAYSTORE_URL =
  "https://play.google.com/store/apps/details?id=com.afolabi_mubarak.meganews";

const APP_SCHEME = "meganews://";

export const onShare = async (article: any) => {
  try {
    const deepLink = `${APP_SCHEME}details?url=${encodeURIComponent(
      article.url,
    )}`;

    const message = `
🔥 MegaNews Story

${article.title}

Read full story:
${deepLink}

📲 If you don't have the app, download it here:
${PLAYSTORE_URL}

Shared via MegaNews 🇳🇬
    `;

    const result = await Share.share({
      message,
      url: deepLink,
      title: "MegaNews",
    });

    if (result.action === Share.sharedAction) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  } catch (error) {
    console.log("Share error:", error);
  }
};
