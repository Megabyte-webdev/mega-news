import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function ArticleCard({
  item,
  isSaved,
  onSave,
  onShare,
  onPress,
}: any) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={onPress}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.source}>{item.source.name}</Text>
          <View style={styles.iconGroup}>
            <TouchableOpacity onPress={onShare} style={{ marginRight: 15 }}>
              <Ionicons name="share-outline" size={20} color="#636366" />
            </TouchableOpacity>

            {/* The Bookmark Icon toggles based on isSaved */}
            <TouchableOpacity onPress={onSave}>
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
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  image: { width: "100%", height: 200, backgroundColor: "#E5E5EA" },
  content: { padding: 15 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  source: { fontSize: 12, color: "#007AFF", fontWeight: "bold" },
  iconGroup: { flexDirection: "row", alignItems: "center" },
  title: { fontSize: 17, fontWeight: "700", marginTop: 5, color: "#1C1C1E" },
  desc: { fontSize: 13, color: "#666", marginTop: 5, lineHeight: 18 },
});
