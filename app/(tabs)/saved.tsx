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

export default function SavedScreen() {
  const [saved, setSaved] = useState([]);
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
      style={styles.itemRow}
      onPress={() =>
        router.push({
          pathname: "/details",
          params: { url: item.url, title: item.title },
        })
      }
    >
      <Image source={{ uri: item.image }} style={styles.thumbnail} />

      {/* FIXED: Changed <div> to <View> */}
      <View style={styles.textContainer}>
        <Text style={styles.sourceText}>{item.source.name}</Text>
        <Text style={styles.itemTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.dateText}>
          {new Date(item.publishedAt).toLocaleDateString()}
        </Text>
      </View>

      <TouchableOpacity
        onPress={() => removeSaved(item.url)}
        style={styles.removeBtn}
      >
        <Ionicons name="trash-outline" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved Articles</Text>
        <Text style={styles.count}>{saved.length} items</Text>
      </View>

      {saved.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bookmark-outline" size={80} color="#D1D1D6" />
          <Text style={styles.emptyText}>Your reading list is empty</Text>
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={(item) => item.url}
          renderItem={renderSavedItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { padding: 20, borderBottomWidth: 1, borderBottomColor: "#F2F2F7" },
  headerTitle: { fontSize: 28, fontWeight: "800", color: "#1C1C1E" },
  count: { color: "gray", fontSize: 14, marginTop: 4 },
  listContent: { padding: 16 },
  itemRow: {
    flexDirection: "row",
    marginBottom: 20,
    alignItems: "center",
    backgroundColor: "#fff",
  },
  thumbnail: {
    width: 100,
    height: 70,
    borderRadius: 8,
    backgroundColor: "#F2F2F7",
  },
  textContainer: { flex: 1, marginLeft: 12, marginRight: 8 },
  sourceText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#007AFF",
    textTransform: "uppercase",
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 2,
    color: "#1C1C1E",
  },
  dateText: { fontSize: 12, color: "#8E8E93", marginTop: 4 },
  removeBtn: { padding: 8 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 100,
  },
  emptyText: {
    marginTop: 16,
    color: "#8E8E93",
    fontSize: 16,
    fontWeight: "500",
  },
});
