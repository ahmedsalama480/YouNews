import { useEffect, useState } from "react";
import { Image as RNImage, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

const GOLD = "#C9A84C";
const NAVY = "#000000";
const NAVY3 = "#0F0F0F";
const YOUTUBE_API_KEY = "AIzaSyBOtNV0l8-uHznJvpAV-Z-r64jhQBpeP_c";

export default function InfluencerPage() {
  const { channelId, name, color } = useLocalSearchParams();
  const router = useRouter();
  const [videos, setVideos] = useState<any[]>([]);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&maxResults=9&order=date&type=video&key=${YOUTUBE_API_KEY}`
        );
        const data = await res.json();
        if (data.items) setVideos(data.items);
      } catch (e) {}
    };
    fetchVideos();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: NAVY }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* HEADER */}
        <View style={{ padding: 20, paddingTop: 60, flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 16 }}>
            <Text style={{ color: GOLD, fontSize: 16 }}>رجوع ←</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff", flex: 1, textAlign: "right" }}>{name}</Text>
        </View>

        {/* VIDEOS */}
        <View style={{ paddingHorizontal: 16 }}>
          {videos.map((item, i) => (
            <TouchableOpacity key={i} style={{ flexDirection: "row", marginBottom: 16, alignItems: "center" }}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff", textAlign: "right" }} numberOfLines={2}>{item.snippet.title}</Text>
                <Text style={{ fontSize: 11, color: GOLD, marginTop: 4, textAlign: "right" }}>{item.snippet.channelTitle}</Text>
              </View>
              {item.snippet.thumbnails?.medium?.url ? (
                <RNImage source={{ uri: item.snippet.thumbnails.medium.url }} style={{ width: 120, height: 70, borderRadius: 8 }} />
              ) : null}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}