import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { getArticleByUrl, saveArticle } from "./utils/cache";
import { onShare } from "./utils/functions";

export default function Details() {
  const { url } = useLocalSearchParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [cached, setCached] = useState<any>(null);

  if (!url || typeof url !== "string") {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.error}>Invalid article</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // 🚀 CHECK CACHE FIRST
  useEffect(() => {
    const loadCache = async () => {
      const found = await getArticleByUrl(url);
      if (found) {
        setCached(found);
      }
    };

    loadCache();
  }, [url]);

  const readerMode = `
    (function() {
      const clean = () => {
        const remove = [
          "header","footer","nav","aside","form",
          ".ads",".advertisement",".sidebar",".menu"
        ];

        remove.forEach(sel => {
          document.querySelectorAll(sel).forEach(e => e.remove());
        });

        document.body.style.fontFamily =
          "-apple-system, BlinkMacSystemFont, sans-serif";
        document.body.style.fontSize = "18px";
        document.body.style.lineHeight = "1.7";
        document.body.style.maxWidth = "720px";
        document.body.style.margin = "0 auto";
        document.body.style.padding = "16px";
        document.body.style.color = "#1C1C1E";
        document.body.style.background = "#FFFFFF";
      };

      setTimeout(clean, 600);
    })();
    true;
  `;

  return (
    <SafeAreaView style={styles.container}>
      {/* PROGRESS */}
      <View style={[styles.progress, { width: `${progress * 100}%` }]} />

      {/* TOP BAR */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="chevron-back" size={22} color="#1C1C1E" />
        </TouchableOpacity>

        <Text style={styles.brand}>
          MEGA<Text style={{ color: "#007AFF" }}>NEWS</Text>
        </Text>

        <TouchableOpacity
          onPress={() => onShare({ url })}
          style={styles.iconBtn}
        >
          <Ionicons name="paper-plane-outline" size={20} color="#1C1C1E" />
        </TouchableOpacity>
      </View>

      {/* CACHE BANNER */}
      {cached && (
        <View style={styles.cacheBar}>
          <Ionicons name="cloud-done" size={14} color="#34C759" />
          <Text style={styles.cacheText}>Saved for offline reading</Text>
        </View>
      )}

      {/* LOADER */}
      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}

      {/* WEBVIEW */}
      <WebView
        source={{ uri: url }}
        style={{ flex: 1 }}
        injectedJavaScript={readerMode}
        onLoadEnd={async () => {
          setLoading(false);

          // 💾 AUTO SAVE AFTER LOAD
          await saveArticle({
            url,
            title: url,
          });
        }}
        onLoadProgress={(e) => setProgress(e.nativeEvent.progress)}
        startInLoadingState
      />
    </SafeAreaView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  topBar: {
    height: 52,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F7",
  },

  brand: {
    fontSize: 15,
    fontWeight: "800",
  },

  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F2F2F7",
    alignItems: "center",
    justifyContent: "center",
  },

  progress: {
    height: 2,
    backgroundColor: "#007AFF",
  },

  cacheBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 6,
    paddingHorizontal: 12,
    backgroundColor: "#F2FFF5",
  },

  cacheText: {
    fontSize: 12,
    color: "#34C759",
    fontWeight: "500",
  },

  loader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  error: { fontSize: 16 },
  back: { marginTop: 10, color: "#007AFF", fontWeight: "600" },
});
