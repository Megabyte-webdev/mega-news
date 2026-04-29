import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { onShare } from "../utils/functions";

export default function SavedScreen() {
  const [saved, setSaved] = useState<any[]>([]);
  const router = useRouter();

  useFocusEffect(
    React.useCallback(() => {
      const loadSaved = async () => {
        const data = await AsyncStorage.getItem("@saved_articles");
        if (data) {
          setSaved(JSON.parse(data));
        }
      };
      loadSaved();
    }, []),
  );

  const removeSaved = async (url: string) => {
    const updated = saved.filter((item: any) => item.url !== url);
    setSaved(updated);
    await AsyncStorage.setItem("@saved_articles", JSON.stringify(updated));
  };

  const renderSavedItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: "/details",
          params: { url: item.url, title: item.title },
        })
      }
    >
      {/* Thumbnail */}
      <Image source={{ uri: item.image }} style={styles.thumbnail} />

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.source}>{item.source?.name}</Text>

        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>

        <Text style={styles.date}>
          {new Date(item.publishedAt).toLocaleDateString()}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => onShare(item)}
          hitSlop={10}
          style={styles.actionBtn}
        >
          <Ionicons name="paper-plane-outline" size={20} color="#636366" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => removeSaved(item.url)}
          hitSlop={10}
          style={styles.actionBtn}
        >
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved</Text>
        <Text style={styles.count}>{saved.length} articles</Text>
      </View>

      {/* Empty state */}
      {saved.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bookmark-outline" size={80} color="#D1D1D6" />
          <Text style={styles.emptyText}>No saved articles yet</Text>
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={(item) => item.url}
          renderItem={renderSavedItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9F9FB",
    paddingVertical: 20,
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 10,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1C1C1E",
  },

  count: {
    fontSize: 13,
    color: "#8E8E93",
    marginTop: 4,
  },

  list: {
    padding: 16,
  },

  /* CARD */
  card: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#fff",
    borderRadius: 16,

    padding: 12,
    marginBottom: 14,

    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },

  thumbnail: {
    width: 88,
    height: 74,
    borderRadius: 12,
    backgroundColor: "#F2F2F7",
  },

  content: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },

  source: {
    fontSize: 10,
    fontWeight: "600",
    color: "#007AFF",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1C1C1E",
    marginTop: 4,
    lineHeight: 20,
  },

  date: {
    fontSize: 12,
    color: "#8E8E93",
    marginTop: 6,
  },

  /* ACTIONS */
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  actionBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: "#F2F2F7",
  },

  /* EMPTY */
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 80,
  },

  emptyText: {
    marginTop: 12,
    fontSize: 15,
    color: "#8E8E93",
    fontWeight: "500",
  },
});
