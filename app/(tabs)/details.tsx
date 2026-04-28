import { useLocalSearchParams } from "expo-router";
import { WebView } from "react-native-webview";

export default function Details() {
  const { url } = useLocalSearchParams();
  return <WebView source={{ uri: url as string }} style={{ flex: 1 }} />;
}
