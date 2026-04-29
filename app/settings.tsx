import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const SNAP_TOP = SCREEN_HEIGHT * 0.1;
const SNAP_MID = SCREEN_HEIGHT * 0.45;

const SPRING_CONFIG = {
  damping: 20,
  stiffness: 90,
  mass: 1,
  overshootClamping: true,
  restDisplacementThreshold: 0.1,
  restSpeedThreshold: 0.1,
};

export default function Settings() {
  const router = useRouter();
  const [hasLayout, setHasLayout] = useState(false);
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);
  const animatedOnce = useRef(false);

  const translateY = useSharedValue(SCREEN_HEIGHT);
  const context = useSharedValue(0);

  // Load saved preferences on mount
  useEffect(() => {
    const loadPrefs = async () => {
      const val = await AsyncStorage.getItem("notif_pref");
      if (val !== null) setIsNotificationsEnabled(JSON.parse(val));
    };
    loadPrefs();
  }, []);

  const onLayout = useCallback(() => {
    if (!animatedOnce.current) {
      translateY.value = withSpring(SNAP_MID, SPRING_CONFIG);
      animatedOnce.current = true;
      setHasLayout(true);
    }
  }, []);

  const handleNavigation = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  };
  const closeSheet = () => {
    translateY.value = withSpring(SCREEN_HEIGHT, SPRING_CONFIG, (finished) => {
      if (finished) {
        runOnJS(handleNavigation)();
      }
    });
  };

  const handleNotifChange = async (value: boolean) => {
    setIsNotificationsEnabled(value);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await AsyncStorage.setItem("notif_pref", JSON.stringify(value));
  };

  const handleClearCache = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert("Clear Cache", "This will remove all cached articles.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => console.log("Cache Cleared"),
      },
    ]);
  };

  const gesture = Gesture.Pan()
    .onStart(() => {
      context.value = translateY.value;
    })
    .onUpdate((e) => {
      translateY.value = Math.max(context.value + e.translationY, SNAP_TOP);
    })
    .onEnd((e) => {
      if (translateY.value > SCREEN_HEIGHT * 0.7 || e.velocityY > 600) {
        runOnJS(closeSheet)();
      } else if (translateY.value < SCREEN_HEIGHT * 0.3 || e.velocityY < -600) {
        translateY.value = withSpring(SNAP_TOP, SPRING_CONFIG);
      } else {
        translateY.value = withSpring(SNAP_MID, SPRING_CONFIG);
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.overlay} onLayout={onLayout}>
      <TouchableOpacity
        style={styles.dismissArea}
        activeOpacity={1}
        onPress={closeSheet}
      />

      {hasLayout && (
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.sheet, sheetStyle]}>
            <View style={styles.handle} />

            <View style={styles.header}>
              <Text style={styles.headerTitle}>Settings</Text>
              <TouchableOpacity onPress={closeSheet}>
                <Ionicons name="close-circle" size={30} color="#D1D1D6" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 120 }}
              bounces={false}
            >
              {/* Section: Notifications */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Preferences</Text>
                <View style={styles.row}>
                  <View style={styles.rowLeft}>
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: "#007AFF" },
                      ]}
                    >
                      <Ionicons name="notifications" size={18} color="white" />
                    </View>
                    <Text style={styles.rowLabel}>Daily Reminders</Text>
                  </View>
                  <Switch
                    value={isNotificationsEnabled}
                    onValueChange={handleNotifChange}
                    trackColor={{ false: "#D1D1D6", true: "#34C759" }}
                  />
                </View>
              </View>

              {/* Section: System */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>System</Text>
                <TouchableOpacity style={styles.row} onPress={handleClearCache}>
                  <View style={styles.rowLeft}>
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: "#FF3B30" },
                      ]}
                    >
                      <Ionicons name="trash" size={18} color="white" />
                    </View>
                    <Text style={styles.rowLabel}>Clear News Cache</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
                </TouchableOpacity>
              </View>

              {/* Section: App Info */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>About</Text>
                <View style={styles.row}>
                  <View style={styles.rowLeft}>
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: "#5856D6" },
                      ]}
                    >
                      <Ionicons name="code-working" size={18} color="white" />
                    </View>
                    <Text style={styles.rowLabel}>Developer</Text>
                  </View>
                  <Text style={styles.rowValue}>Afolabi Mubarak</Text>
                </View>

                <View style={styles.row}>
                  <View style={styles.rowLeft}>
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: "#8E8E93" },
                      ]}
                    >
                      <Ionicons
                        name="information-circle"
                        size={18}
                        color="white"
                      />
                    </View>
                    <Text style={styles.rowLabel}>Version</Text>
                  </View>
                  <Text style={styles.rowValue}>1.0.2 (Build 42)</Text>
                </View>
              </View>

              <Text style={styles.footerText}>MegaNews 🇳🇬</Text>
              <Text style={styles.subFooter}>Stay informed, stay ahead.</Text>
            </ScrollView>
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  dismissArea: { ...StyleSheet.absoluteFillObject },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT,
    backgroundColor: "#F2F2F7", // iOS Grouped Table color
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  handle: {
    width: 36,
    height: 5,
    backgroundColor: "#D1D1D6",
    borderRadius: 3,
    alignSelf: "center",
    marginTop: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 10,
  },
  headerTitle: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  section: { marginTop: 25, paddingHorizontal: 20 },
  sectionTitle: {
    fontSize: 13,
    color: "#8E8E93",
    marginBottom: 8,
    marginLeft: 10,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  rowLeft: { flexDirection: "row", alignItems: "center" },
  iconContainer: {
    width: 30,
    height: 30,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  rowLabel: { fontSize: 17, fontWeight: "500", color: "#1C1C1E" },
  rowValue: { fontSize: 16, color: "#8E8E93" },
  footerText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
    fontWeight: "700",
    color: "#3A3A3C",
  },
  subFooter: {
    textAlign: "center",
    marginTop: 4,
    fontSize: 12,
    color: "#8E8E93",
  },
});
