import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ArticleCard from "../components/ArticleCard";
import NewsHeader from "../components/NewsHeader";
import { onShare } from "../utils/functions";
import { sendInstantSaveAlert } from "../utils/notifications";

const API_KEY = "67fa77e5ab35ed0ab8a4b629c0ca5b18";
const CACHE_KEY = "@news_cache_";

export default function NewsFeed() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);

  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [savedArticles, setSavedArticles] = useState<any[]>([]);

  const [query, setQuery] = useState("general");
  const [country, setCountry] = useState("ng");
  const [page, setPage] = useState(1);

  // 1. Load saved articles from storage on mount
  useEffect(() => {
    const loadSaved = async () => {
      try {
        const stored = await AsyncStorage.getItem("@saved_articles");
        if (stored) setSavedArticles(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to load saved articles", e);
      }
    };
    loadSaved();
  }, []);

  // 2. Fetch news when filters change
  useEffect(() => {
    setPage(1);
    fetchNews(query, 1, true);
  }, [country, query]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const fetchNews = async (
    searchTarget: string,
    pageNumber: number = 1,
    replace: boolean = false,
  ) => {
    const target = searchTarget.toLowerCase().trim() || "general";
    try {
      if (pageNumber === 1) setLoading(true);
      else setLoadingMore(true);

      const url = `https://gnews.io/api/v4/top-headlines?category=${target}&lang=en&country=${country}&max=10&page=${pageNumber}&apikey=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.articles) {
        setArticles((prev) =>
          replace ? data.articles : [...prev, ...data.articles],
        );

        await AsyncStorage.setItem(
          `${CACHE_KEY}${country}_${target}_${pageNumber}`,
          JSON.stringify({
            timestamp: Date.now(),
            data: data.articles,
          }),
        );
      }
    } catch (e) {
      console.log("Fetch error:", e);
    } finally {
      setLoading(false);
      setLoadingMore(false);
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

  const loadMore = () => {
    if (loadingMore || loading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchNews(query, nextPage, false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <NewsHeader
        scrollY={scrollY}
        query={query}
        setQuery={setQuery}
        onSearch={(val: string) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setPage(1);
          fetchNews(val, 1, true);
        }}
        selectedCountry={country}
        setCountry={setCountry}
        onSettingsPress={() => router.push("/settings")}
      />

      <Animated.FlatList
        data={articles}
        keyExtractor={(item, index) => `${item.url}-${index}`}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop: 20, paddingBottom: 80 },
        ]}
        renderItem={({ item }: any) => {
          // CHECK SAVED STATUS HERE
          const isSaved = savedArticles.some((a: any) => a.url === item.url);

          return (
            <ArticleCard
              item={item}
              isSaved={isSaved}
              onShare={() => onShare(item)}
              onSave={() => toggleSave(item)} // FIX: PASS THE FUNCTION
              onPress={() =>
                router.push({
                  pathname: "/details",
                  params: { url: item.url },
                })
              }
            />
          );
        }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              size="small"
              color="#007AFF"
              style={{ margin: 20 }}
            />
          ) : null
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={{ color: "#8e8e93" }}>No articles found</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 10 },
  emptyContainer: { marginTop: 100, alignItems: "center" },
});
