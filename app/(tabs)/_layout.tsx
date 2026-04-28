import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { Tabs } from "expo-router";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

function CustomTabBar({ state, navigation }: any) {
  // Only show these tabs
  const visibleRoutes = state.routes.filter(
    (route: any) => route.name === "index" || route.name === "saved",
  );

  return (
    <View style={styles.wrapper}>
      {Platform.OS === "ios" && (
        <BlurView intensity={90} tint="light" style={StyleSheet.absoluteFill} />
      )}

      <View style={styles.container}>
        {visibleRoutes.map((route: any) => {
          const routeIndex = state.routes.findIndex(
            (r: any) => r.key === route.key,
          );
          const isFocused = state.index === routeIndex;

          const icon =
            route.name === "index"
              ? isFocused
                ? "flash"
                : "flash-outline"
              : isFocused
                ? "bookmark"
                : "bookmark-outline";

          const animatedStyle = useAnimatedStyle(() => ({
            transform: [
              { scale: withSpring(isFocused ? 1.15 : 1) },
              { translateY: withSpring(isFocused ? -4 : 0) },
            ],
          }));

          const onPress = () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            navigation.navigate(route.name);
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={styles.tab}
              activeOpacity={0.8}
            >
              <Animated.View
                style={[
                  styles.iconWrapper,
                  isFocused && styles.activeBubble,
                  animatedStyle,
                ]}
              >
                <Ionicons
                  name={icon}
                  size={22}
                  color={isFocused ? "#fff" : "#8E8E93"}
                />
              </Animated.View>

              {isFocused && (
                <Text style={styles.label}>
                  {route.name === "index" ? "Discover" : "Saved"}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="saved" />
      {/* Hidden route */}
      <Tabs.Screen name="details" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 30 : 16,
    width: "100%",
    alignItems: "center",
  },

  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",

    paddingHorizontal: 12,
    paddingBottom: 10,
    height: 55,
    borderRadius: 20,
    width: 200,

    gap: 8,

    backgroundColor: Platform.OS === "ios" ? "rgba(255,255,255,0.6)" : "#fff",

    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
  },

  tab: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },

  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },

  activeBubble: {
    backgroundColor: "#0A84FF",
  },

  label: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: "600",
    color: "#0A84FF",
  },
});
