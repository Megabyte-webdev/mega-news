import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { sendInstantSaveAlert } from "../utils/notifications";

const API_KEY = "67fa77e5ab35ed0ab8a4b629c0ca5b18";

export default function NewsFeed() {
  const [articles, setArticles] = useState<any[]>([]);
  const [savedArticles, setSavedArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const router = useRouter();

  // Initial Load
  useEffect(() => {
    const init = async () => {
      const cached = await AsyncStorage.getItem("@news_cache");
      const saved = await AsyncStorage.getItem("@saved_articles");
      if (cached) setArticles(JSON.parse(cached));
      if (saved) setSavedArticles(JSON.parse(saved));
      fetchNews(1);
    };
    init();
  }, []);

  const fetchNews = async (pageNum: number) => {
    if (loading) return;
    setLoading(true);

    try {
      // Using 'max=10' to make the scroll threshold easier to test
      const url = `https://gnews.io/api/v4/search?q=Nigeria&country=ng&lang=en&page=${pageNum}&max=10&apikey=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.articles) {
        if (pageNum === 1) {
          // If first page, replace list and update cache
          setArticles(data.articles);
          await AsyncStorage.setItem(
            "@news_cache",
            JSON.stringify(data.articles),
          );
        } else {
          // If loading more, append to the end of the existing list
          setArticles((prev) => [...prev, ...data.articles]);
        }
      }
    } catch (e) {
      console.log("Fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1); // Reset page to 1
    await fetchNews(1);
    setRefreshing(false);
  }, []);

  const loadMore = () => {
    if (!loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchNews(nextPage);
    }
  };

  const onShare = async (article: any) => {
    try {
      const result = await Share.share({
        message: `Check out this story: ${article.title}\n\nRead more here: ${article.url}`,
        url: article.url, // iOS only, message handles it for Android
        title: article.title,
      });

      if (result.action === Share.sharedAction) {
        // User shared the content!
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.log("Error sharing:", error);
    }
  };

  const toggleSave = async (article: any) => {
    let updatedSaved;
    const isSaved = savedArticles.some((a: any) => a.url === article.url);
    if (isSaved) {
      updatedSaved = savedArticles.filter((a: any) => a.url !== article.url);
    } else {
      updatedSaved = [...savedArticles, article];
      await sendInstantSaveAlert(article.title, article.url);
    }
    setSavedArticles(updatedSaved);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    await AsyncStorage.setItem("@saved_articles", JSON.stringify(updatedSaved));
  };

  const renderArticle = ({ item }: { item: any }) => {
    const isSaved = savedArticles.some((a: any) => a.url === item.url);
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() =>
          router.push({
            pathname: "/details",
            params: { url: item.url, title: item.title },
          })
        }
      >
        <Image source={{ uri: item.image }} style={styles.image} />
        <View style={styles.content}>
          <View style={styles.row}>
            <Text style={styles.source}>{item.source.name}</Text>
            <View style={styles.iconGroup}>
              {/* SHARE BUTTON */}
              <TouchableOpacity
                onPress={() => onShare(item)}
                hitSlop={10}
                style={{ marginRight: 15 }}
              >
                <Ionicons name="share-outline" size={22} color="#636366" />
              </TouchableOpacity>

              {/* BOOKMARK BUTTON */}
              <TouchableOpacity onPress={() => toggleSave(item)} hitSlop={10}>
                <Ionicons
                  name={isSaved ? "bookmark" : "bookmark-outline"}
                  size={22}
                  color={isSaved ? "#007AFF" : "#636366"}
                />
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.desc} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={articles}
      keyExtractor={(item, index) => `${item.url}-${index}`}
      renderItem={renderArticle}
      style={styles.container}
      // Pull to Refresh
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#007AFF"
        />
      }
      // Infinite Scroll Props
      onEndReached={loadMore}
      onEndReachedThreshold={0.5} // Loads more when 50% from the bottom
      ListHeaderComponent={
        <View style={styles.brandHeader}>
          <View style={styles.row}>
            <View>
              <Text style={styles.brandName}>MEGA NEWS</Text>
              <Text style={styles.date}>
                {new Date().toDateString().toUpperCase()}
              </Text>
            </View>
            {/* Optional: Add a user icon or search icon here later */}
            <Ionicons name="person-circle-outline" size={32} color="#1c1c1e" />
          </View>
        </View>
      }
      ListFooterComponent={
        loading && !refreshing ? (
          <View style={styles.footerLoader}>
            <ActivityIndicator size="small" color="#007AFF" />
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  topHeader: {
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  date: {
    color: "gray",
    textTransform: "uppercase",
    fontSize: 12,
    fontWeight: "600",
  },
  bigTitle: { fontSize: 34, fontWeight: "800" },
  card: {
    backgroundColor: "#fff",
    marginBottom: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  image: { width: "100%", height: 200, backgroundColor: "#E5E5EA" },
  content: { padding: 15 },
  brandHeader: {
    paddingHorizontal: 20,
    paddingTop: 60, // Space for the notch
    paddingBottom: 20,
    backgroundColor: "#fff",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandName: {
    fontSize: 28,
    fontWeight: "900", // Extra bold for "Mega"
    letterSpacing: -1,
    color: "#007AFF", // Your brand color
  },
  source: {
    color: "#007AFF",
    fontWeight: "bold",
    fontSize: 12,
    textTransform: "uppercase",
  },
  title: { fontSize: 18, fontWeight: "700", marginTop: 5, color: "#1C1C1E" },
  desc: { color: "#636366", fontSize: 14, marginTop: 5, lineHeight: 20 },
  footerLoader: { paddingVertical: 20, alignItems: "center" },

  subTitle: {
    fontSize: 14,
    color: "#8E8E93",
    marginTop: 4,
    fontWeight: "500",
  },

  iconGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
});
