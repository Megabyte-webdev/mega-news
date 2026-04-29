import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const categories = [
  "general",
  "business",
  "technology",
  "sports",
  "entertainment",
  "health",
];

const africanCountries = [
  { label: "🌍 Global", code: "" },
  { label: "🇳🇬 Nigeria", code: "ng" },
  { label: "🇿🇦 South Africa", code: "South Africa" },
  { label: "🇰🇪 Kenya", code: "Kenya" },
  { label: "🇬🇭 Ghana", code: "Ghana" },
  { label: "🇪🇬 Egypt", code: "eg" },
  { label: "🇲🇦 Morocco", code: "ma" },
];

export default function NewsHeader({
  scrollY,
  query,
  setQuery,
  onSearch,
  selectedCountry,
  setCountry,
  onSettingsPress,
}: any) {
  const [modalVisible, setModalVisible] = useState(false);

  const handleCountryPick = (code: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCountry(code);
    setModalVisible(false);
  };

  return (
    <>
      {/* ================= TOP HEADER (can collapse) ================= */}
      <View style={styles.header}>
        <View style={styles.row}>
          <View>
            <Text style={styles.brand}>MEGANEWS</Text>
            <Text style={styles.date}>{new Date().toDateString()}</Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => setModalVisible(true)}
            >
              <Ionicons name="globe-outline" size={20} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconBtn} onPress={onSettingsPress}>
              <Ionicons name="settings-outline" size={20} />
            </TouchableOpacity>
          </View>
        </View>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color="#999" />
          <TextInput
            placeholder="Search news..."
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => onSearch(query)}
            style={styles.input}
          />
        </View>
      </View>

      <View style={styles.stickyCategories}>
        <Text style={styles.section}>Categories</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {categories.map((item) => {
            const active = query === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setQuery(item);
                  onSearch(item);
                }}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 🌍 COUNTRY MODAL */}
      <Modal visible={modalVisible} animationType="slide">
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Region</Text>

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={24} />
            </TouchableOpacity>
          </View>

          <FlatList
            data={africanCountries}
            keyExtractor={(i) => i.code}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => handleCountryPick(item.code)}
              >
                <Text style={styles.modalItemText}>{item.label}</Text>

                {selectedCountry === item.code && (
                  <Ionicons name="checkmark" size={20} color="#007AFF" />
                )}
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#fff",
    paddingTop: 60,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F7",
  },

  stickyCategories: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F7",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  brand: {
    fontSize: 24,
    fontWeight: "900",
  },

  date: {
    fontSize: 12,
    color: "#8E8E93",
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },

  iconBtn: {
    backgroundColor: "#F2F2F7",
    padding: 8,
    borderRadius: 20,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
    marginVertical: 10,
    paddingHorizontal: 10,
  },

  input: {
    flex: 1,
    padding: 10,
  },

  section: {
    fontSize: 12,
    color: "#8E8E93",
    marginBottom: 8,
    textTransform: "uppercase",
  },

  chipsRow: {
    flexDirection: "row",
    overflowX: "auto",
    gap: 8,
    paddingVertical: 5,
    paddingRight: 20,
  },

  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F2F2F7",
    borderRadius: 8,
  },

  chipActive: {
    backgroundColor: "#007AFF",
  },

  chipText: {
    textTransform: "capitalize",
  },

  chipTextActive: {
    color: "#fff",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
  },

  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F7",
  },

  modalItemText: {
    fontSize: 16,
  },
});
