import { useLocalSearchParams, useRouter } from "expo-router";
import { View, Text, TouchableOpacity } from "react-native";
import { WebView } from "react-native-webview";

const GOLD = "#C9A84C";

export default function VideoPage() {
  const { videoId, title } = useLocalSearchParams();
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      {/* HEADER */}
      <View style={{ paddingTop: 55, paddingHorizontal: 16, paddingBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: GOLD, fontSize: 16 }}>رجوع ←</Text>
        </TouchableOpacity>
        <Text style={{ color: "#fff", fontSize: 13, fontWeight: "700", flex: 1, textAlign: "right", marginRight: 10 }} numberOfLines={1}>{title}</Text>
      </View>

      {/* VIDEO */}
      <WebView
        source={{ uri: `https://www.youtube.com/embed/${videoId}?autoplay=1` }}
        style={{ flex: 1 }}
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
      />
    </View>
  );
}