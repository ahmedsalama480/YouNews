import { useEffect, useState } from "react";
import { Image as RNImage, ScrollView, Text, TouchableOpacity, View } from "react-native";
import Svg, { Text as SvgText } from "react-native-svg";
import { db } from "./firebase";
import { ref, onValue, set } from "firebase/database";
import { fetchAndCacheVideos } from "./fetchAndCache";
import { useRouter } from "expo-router";
import AnimatedCard from "./AnimatedCard";
import { incrementVideoView, getTopVideos } from "./views";
import { fetchChannelVideos, fetchNewsArticles } from "./rss";
import * as Haptics from "expo-haptics";
const GOLD = "#C9A84C";
const NAVY = "#000000";
const NAVY3 = "#0F0F0F";

const YOUTUBE_API_KEY = "AIzaSyBOtNV0l8-uHznJvpAV-Z-r64jhQBpeP_c";

const influencers = [
  { id: 1,  name: "أحمد سلامة",       color: "#C9A84C", isNew: true,  channelId: "UCE4MEisT4P5KcX96oRmcsUg" },
  { id: 2,  name: "المخبر الاقتصادي", color: "#4A90D9", isNew: true,  channelId: "UC4kRorAXuIkyIX6vwXKaLWg" },
  { id: 3,  name: "أحمد سعيد",        color: "#7B68EE", isNew: false, channelId: "UChc0Yw9NkSb8Thy53MsM3gw" },
  { id: 4,  name: "زايل الكتاب",      color: "#26A69A", isNew: true,  channelId: "UC4moDiwIJPtcjk8ITj_I7VQ" },
  { id: 5,  name: "سامري",            color: "#EF5350", isNew: false, channelId: "UC3WziBdrb8ztqlt0n4k9dNw" },
  { id: 6,  name: "الهاشم",           color: "#FF7043", isNew: true,  channelId: "UCN1Lyow-3R4jtN-cddDd_eQ" },
  { id: 7,  name: "د. عمر أسامة",     color: "#66BB6A", isNew: false, channelId: "UCyiLIKHdIAMl9BxIHysxjuQ" },
  { id: 8,  name: "حسن بلبل",         color: "#C9A84C", isNew: true,  channelId: "UCrvShC2Ahh-LpzCJ-qcfzsg" },
  { id: 9,  name: "ريهام عياد",       color: "#4A90D9", isNew: false, channelId: "UCLyjusCGibtT-9qyqqdH8hQ" },
  { id: 10, name: "قاعدة التاريخ",    color: "#7B68EE", isNew: true,  channelId: "UC1QV8Af65UMkQrDSPrBPc1Q" },
  { id: 11, name: "Arab Games",       color: "#26A69A", isNew: false, channelId: "UCV2JkEBmtfSYGAIlprAhAyQ" },
  { id: 12, name: "مشايعة",           color: "#EF5350", isNew: true,  channelId: "UCPOw2O3_uZ1doro9iR4x6vw" },
  { id: 13, name: "SHoNgxxBoNg",      color: "#FF7043", isNew: false, channelId: "UC5hnxbraFmMPxv63U4hCwTQ" },
  { id: 14, name: "BBC عربي",         color: "#66BB6A", isNew: true,  channelId: "UCelk6aHijZq-GJBBB9YpReA" },
  { id: 15, name: "CNN عربي",         color: "#C9A84C", isNew: false, channelId: "UCSC_8gNeqj7hVDSPRzTc9_A" },
  { id: 16, name: "Johnny Harris",    color: "#4A90D9", isNew: true,  channelId: "UCmGSJVG3mCRXVOP4yZrU1Dw" },
  { id: 17, name: "Unbox Therapy",    color: "#7B68EE", isNew: false, channelId: "UCsTcErHg8oDvUnTzoqsYeNw" },
  { id: 18, name: "UrAvgConsumer",    color: "#26A69A", isNew: true,  channelId: "UC9fSZHEh6XsRpX-xJc6lT3A" },
];

const newsChannels = [
  { name: "CNN عربي",   tag: "أخبار عالمية", color: "#CC0000", channelId: "UCSC_8gNeqj7hVDSPRzTc9_A" },
  { name: "BBC عربي",   tag: "تقارير دولية", color: "#BB1919", channelId: "UCelk6aHijZq-GJBBB9YpReA" },
  { name: "الجزيرة",    tag: "أخبار عاجلة",  color: "#005A96", channelId: "UCfiwzLy-8yKzIbsmZTzxDgw" },
  { name: "العربية",    tag: "أخبار عربية",  color: "#C9A84C", channelId: "UCt4hJHIsb4UEEMNFnBkNpMg" },
  { name: "فرانس 24",   tag: "سياسة دولية",  color: "#003F8F", channelId: "UCYs6TTf5YrZKZfnGEuGQpZA" },
  { name: "DW عربية",   tag: "تحليلات",       color: "#C00000", channelId: "UCsHFBEtKSJqKetEE0yHIlrg" },
  { name: "RT عربي",    tag: "أخبار دولية",  color: "#1C5D8F", channelId: "UCMxlJE64RQ3U9pMfIsLYmrA" },
  { name: "CNBC عربية", tag: "اقتصاد ومال",  color: "#0066CC", channelId: "UCYMmXFD8h7oRJsqBs79PFUQ" },
  { name: "الأهرام",    tag: "أخبار مصرية",  color: "#8B0000", channelId: "UCnuYCCGCqX-1wMBWBvCR5eA" },
  { name: "CBC مصر",    tag: "أخبار محلية",  color: "#E4A400", channelId: "UCpvKl3QrJuGNqcBIkJsRqVA" },
];

const videos = [
  { title: "الملف الإيراني الكامل", creator: "أحمد سلامة", initials: "AS", color: "#C9A84C", duration: "٣٢:١٥", views: "٢.٤م" },
  { title: "أزمة البحر الأحمر", creator: "معتز مطر", initials: "MM", color: "#4A90D9", duration: "٢٨:٠٠", views: "١.١م" },
  { title: "تركيا والناتو", creator: "إسراء العبيدي", initials: "IE", color: "#7B68EE", duration: "٤٥:٣٠", views: "٨٨٠ك" },
  { title: "الصين وتايوان 2026", creator: "أحمد بكر", initials: "AB", color: "#26A69A", duration: "٣٨:١٢", views: "٧٦٠ك" },
  { title: "السودان بعد 500 يوم", creator: "معتز مطر", initials: "MM", color: "#4A90D9", duration: "٥٢:٠٠", views: "٦٥٠ك" },
  { title: "أوروبا في 2026", creator: "إسراء العبيدي", initials: "IE", color: "#7B68EE", duration: "٣٥:٢٠", views: "٥٤٠ك" },
  { title: "مصر والاقتصاد", creator: "أحمد سلامة", initials: "AS", color: "#C9A84C", duration: "٤١:٠٥", views: "٤٨٠ك" },
  { title: "الشرق الأوسط الجديد", creator: "أحمد بكر", initials: "AB", color: "#26A69A", duration: "٢٩:٤٥", views: "٣٩٠ك" },
  { title: "روسيا وأوكرانيا", creator: "معتز مطر", initials: "MM", color: "#4A90D9", duration: "٤٨:٣٠", views: "٣٢٠ك" },
];
const topVideos = [
  { title: "مصر 2026: الاقتصاد أولاً", initials: "AS", color: "#C9A84C", views: "٣.١م", isNew: true },
  { title: "الملف الإيراني الكامل", initials: "AS", color: "#C9A84C", views: "٢.٤م", isNew: false },
  { title: "روسيا وأوكرانيا", initials: "MM", color: "#4A90D9", views: "٢.١م", isNew: false },
  { title: "أمريكا بعد الانتخابات", initials: "KM", color: "#EF5350", views: "١.٩م", isNew: false },
  { title: "الشرق الأوسط الجديد", initials: "MM", color: "#4A90D9", views: "١.٧م", isNew: false },
  { title: "السودان بعد 500 يوم", initials: "IE", color: "#7B68EE", views: "١.٥م", isNew: false },
  { title: "تركيا والناتو", initials: "IE", color: "#7B68EE", views: "١.٣م", isNew: true },
  { title: "أزمة البحر الأحمر", initials: "MM", color: "#4A90D9", views: "١.١م", isNew: false },
  { title: "الصين وتايوان 2026", initials: "AB", color: "#26A69A", views: "٩٨٠ك", isNew: false },

];

const shorts = [
  { title: "لحظة سقوط الأسد", creator: "أحمد سلامة", initials: "AS", color: "#C9A84C" },
  { title: "انفجار بيروت توثيق", creator: "BBC عربي", initials: "BB", color: "#66BB6A" },
  { title: "مظاهرات باريس 2026", creator: "معتز مطر", initials: "MM", color: "#4A90D9" },
  { title: "اغتيال فاشل في موسكو", creator: "الهاشم", initials: "HA", color: "#FF7043" },
  { title: "فيضانات الإمارات", creator: "CNN عربي", initials: "CN", color: "#EF5350" },
  { title: "زلزال المغرب", creator: "الجزيرة", initials: "JZ", color: "#005A96" },
  { title: "احتجاجات إيران", creator: "BBC عربي", initials: "BB", color: "#66BB6A" },
  { title: "انتخابات تركيا", creator: "العربية", initials: "AR", color: "#C9A84C" },
  { title: "أزمة السودان", creator: "فرانس 24", initials: "F2", color: "#003F8F" },
];

function OutlineNumber({ number, size }: { number: string; size: number }) {
  return (
    <Svg width={size * 0.65} height={size * 1.2} viewBox={`0 -15 ${size * 0.50} ${size * 1.}`}>
      <SvgText
        x={size * 0.20}
        y={size * 0.65}
        fontSize={size}
        fontWeight="900"
        fill="none"
        stroke={GOLD}
        strokeWidth="1.5"
        strokeOpacity="0.6"
        textAnchor="middle"
        fontFamily="arial"
      >
        {number}
      </SvgText>
    </Svg>
  );
}
const dossiers = [
  { title: "ملف إيران", subtitle: "الأزمة النووية والحرب", color: "#CC0000", icon: "🇮🇷" },
  { title: "ملف ليبيا", subtitle: "الصراع والاستقرار", color: "#26A69A", icon: "🇱🇾" },
  { title: "ملف السودان", subtitle: "الحرب والأزمة الإنسانية", color: "#FF7043", icon: "🇸🇩" },
  { title: "ملف سوريا", subtitle: "ما بعد الأسد", color: "#7B68EE", icon: "🇸🇾" },
  { title: "ملف غزة", subtitle: "الحرب والمفاوضات", color: "#4A90D9", icon: "🇵🇸" },
  { title: "ملف اليمن", subtitle: "الحرب والهدنة", color: "#66BB6A", icon: "🇾🇪" },
];

export default function App() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroVideos, setHeroVideos] = useState<{title: string, sub: string, tag: string, color: string, thumbnail: string}[]>([]);
  const [activeNav, setActiveNav] = useState("home");
  const [thumbnails, setThumbnails] = useState<{[key: string]: string}>({});
  const [latestVideos, setLatestVideos] = useState<any[]>([]);
  const [topVideos, setTopVideos] = useState<any[]>([]);
  const [shortsVideos, setShortsVideos] = useState<any[]>([]);
  const [newsArticles, setNewsArticles] = useState<any[]>([]);
  const [sportsArticles, setSportsArticles] = useState<any[]>([]);
  const router = useRouter();
useEffect(() => {
  const loadThumbnails = async () => {
    const results: {[key: string]: string} = {};
    for (const inf of influencers) {
      const videos = await fetchChannelVideos(inf.channelId);
      if (videos.length > 0) {
        results[inf.channelId] = videos[0].thumbnail;
      }
    }
    setThumbnails(results);
  };
  loadThumbnails();
}, []);

useEffect(() => {
    const loadHeroVideos = async () => {
      const allVideos: any[] = [];
      for (const ch of newsChannels) {
        const videos = await fetchChannelVideos(ch.channelId);
        if (videos.length > 0) {
          allVideos.push({
            title: videos[0].title,
            sub: ch.name,
            tag: ch.tag,
            color: ch.color,
            thumbnail: videos[0].thumbnail,
            videoId: videos[0].videoId,
          });
        }
      }
      setHeroVideos(allVideos);
    };
    loadHeroVideos();
  }, []);
useEffect(() => {
  const loadTopVideos = async () => {
    const videos = await getTopVideos(10);
    setTopVideos(videos);
  };
  loadTopVideos();
}, []);
useEffect(() => {
  const loadLatestVideos = async () => {
    const allVideos: any[] = [];
    for (const inf of influencers) {
      const videos = await fetchChannelVideos(inf.channelId);
      if (videos.length > 0) {
        allVideos.push({
          ...videos[0],
          creator: inf.name,
          color: inf.color,
        });
      }
    }
    setLatestVideos(allVideos);
  };
  loadLatestVideos();
}, []);
useEffect(() => {
  const loadShortsVideos = async () => {
    const allVideos: any[] = [];
    for (const inf of influencers) {
      const videos = await fetchChannelVideos(inf.channelId);
      const shorts = videos.filter((v: any) =>
        v.title.toLowerCase().includes("short") ||
        v.videoId.length < 12
      );
      if (shorts.length > 0) {
        allVideos.push({
          ...shorts[0],
          creator: inf.name,
          color: inf.color,
        });
      }
    }
    setShortsVideos(allVideos);
  };
  loadShortsVideos();
}, []);
useEffect(() => {
  const loadNewsArticles = async () => {
    const feeds = [
      "https://www.aljazeera.net/xml/rss/all.xml",
      "https://arabic.cnn.com/api/v1/rss/rss.xml",
      "https://feeds.bbci.co.uk/arabic/rss.xml",
      "https://www.alarabiya.net/feed/rss2/ar/latest.xml",
    ];
    
    const allArticles: any[] = [];
    for (const feed of feeds) {
      const articles = await fetchNewsArticles(feed);
      allArticles.push(...articles.slice(0, 3));
    }
    setNewsArticles(allArticles);
  };
  loadNewsArticles();
}, []);
useEffect(() => {
  const loadSportsArticles = async () => {
    const feeds = [
      "https://www.filgoal.com/rss/",
      "https://www.yallakora.com/rss/",
      "https://arabic.sport360.com/feed/",
    ];
    const allArticles: any[] = [];
    for (const feed of feeds) {
      const articles = await fetchNewsArticles(feed);
      allArticles.push(...articles.slice(0, 9));
    }
    setSportsArticles(allArticles);
  };
  loadSportsArticles();
}, []);
  useEffect(() => {
    if (!heroVideos || heroVideos.length === 0) return;
    const t = setInterval(() => setHeroIdx(i => (i + 1) % heroVideos.length), 4500);
    return () => clearInterval(t);
  }, [heroVideos]);

const hero = (heroVideos && heroVideos.length > 0 ? heroVideos[heroIdx] : null) || { title: "جاري التحميل...", sub: "", tag: "أخبار", color: GOLD, thumbnail: "" };
  return (
    <View style={{ flex: 1, backgroundColor: NAVY, direction: "rtl" }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 80 }}>

        {/* HEADER */}
        <View style={{ padding: 3, paddingTop: 60 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 1 }}>
            <RNImage source={require("../assets/images/younews.png")} style={{ width: 220, height: 70, borderRadius: 30, alignSelf: "flex-end" }} />
            <Text style={{ fontSize: 20, color: "#555" }}>🔔</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
            {influencers.map(inf => (
              <AnimatedCard key={inf.id} style={{ alignItems: "center", marginLeft: 5 }} onPress={() => router.push({ pathname: "/influencer", params: { channelId: inf.channelId, name: inf.name, color: inf.color } })}>
                <View style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: inf.isNew ? GOLD : "#222", overflow: "hidden", backgroundColor: NAVY3 }}>
                  {thumbnails[inf.channelId] ? (
                    <RNImage source={{ uri: thumbnails[inf.channelId] }} style={{ width: 72, height: 96 }} resizeMode="cover" />
                  ) : (
                    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ fontSize: 14, fontWeight: "900", color: inf.color }}>{inf.name.split(" ")[0]}</Text>
                    </View>
                  )}
                </View>
                <Text style={{ fontSize: 9, color: inf.isNew ? GOLD : "#555", marginTop: 4 }}>{inf.isNew ? "جديد" : inf.name.split(" ")[0]}</Text>
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>

        {/* HERO */}
        <View style={{ height: 250, backgroundColor: "#0a0a0a", margin: 3, borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: "#222" }}>
          {hero.thumbnail ? (
            <RNImage source={{ uri: hero.thumbnail }} style={{ position: "absolute", width: "100%", height: "100%", opacity: 0.35 }} resizeMode="cover" />
          ) : null}
          <View style={{ flex: 1, padding: 20, justifyContent: "center" }}>
            <View style={{ backgroundColor: "#CC0000", borderRadius: 3, paddingHorizontal: 10, paddingVertical: 2, alignSelf: "flex-start", marginBottom: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: "900", color: "#fff" }}>{hero.tag}</Text>
            </View>
            <Text style={{ fontSize: 18, fontWeight: "900", color: "#fff", marginBottom: 4, textAlign: "left", width: "100%" }} numberOfLines={2}>{hero.title}</Text>
<Text style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginBottom: 70, textAlign: "left", width: "100%" }}>{hero.sub}</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <AnimatedCard style={{ backgroundColor: GOLD, borderRadius: 5, paddingHorizontal: 15, paddingVertical: 8 }}>
                <Text style={{ fontSize: 15, fontWeight: "900", color: "#000" }}>▶ شاهد الآن</Text>
              </AnimatedCard>
              <AnimatedCard style={{ borderWidth: 1, borderColor: "#4A90D9", borderRadius: 5, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ fontSize: 15, color: GOLD }}>+ قائمتي</Text>
              </AnimatedCard>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 12, gap: 5 }}>
              {(heroVideos || []).map((_, i) => (
                <AnimatedCard key={i} onPress={() => setHeroIdx(i)}>
                  <View style={{ width: i === heroIdx ? 18 : 5, height: 5, borderRadius: 3, backgroundColor: i === heroIdx ? GOLD : "#333" }} />
                </AnimatedCard>
              ))}
            </View>
          </View>
        </View>

        {/* VIDEOS */}
        <View style={{ paddingHorizontal: 3, marginTop: 12, marginBottom: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <View style={{ width: 3, height: 18, backgroundColor: GOLD, borderRadius: 2, marginLeft: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}>الأحدث</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {latestVideos.map((item, i) => (
              <AnimatedCard key={i} style={{ marginLeft: 10 }} onPress={() => {
  incrementVideoView(item.videoId, item.title, item.thumbnail, item.creator);
  router.push({ pathname: "/video", params: { videoId: item.videoId, title: item.title } });
}}>
<View style={{ width: 150, height: 90, borderRadius: 8, backgroundColor: GOLD, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: GOLD, overflow: "hidden" }}>
  {item.thumbnail ? (
    <RNImage source={{ uri: item.thumbnail }} style={{ width: 150, height: 90 }} resizeMode="cover" />
  ) : (
    <Text style={{ fontSize: 24, fontWeight: "900", color: item.color, opacity: 0.3 }}>{item.creator}</Text>
  )}
  <View style={{ position: "absolute", top: 5, left: 5, backgroundColor: "#4A90D9", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
    <Text style={{ fontSize: 8, fontWeight: "900", color: "#fff" }}>Updates</Text>
  </View>
  <View style={{ position: "absolute", width: 26, height: 26, borderRadius: 13, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}>
    <Text style={{ color: "#fff", fontSize: 10 }}>▶</Text>
  </View>
</View>
                <Text style={{ width: 130, fontSize: 11, color: "#bbb", fontWeight: "600", marginTop: 6 }} numberOfLines={2}>{item.title}</Text>
                <Text style={{ fontSize: 10, color: GOLD, marginTop: 2 }}>{item.creator}</Text>
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>

{/* NEWS ARTICLES */}
        <View style={{ paddingHorizontal: 3, marginTop: 12, marginBottom: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <View style={{ width: 3, height: 18, backgroundColor: GOLD, borderRadius: 2, marginLeft: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}>أخبار</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(newsArticles.length > 0 ? newsArticles : Array(9).fill({})).map((item, i) => (
              <AnimatedCard key={i} style={{ marginLeft: 5, alignItems: "center" }}>
                <View style={{ width: 100, height: 160, borderRadius: 12, backgroundColor: NAVY3, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: GOLD , overflow: "hidden" }}>
               {item.thumbnail ? (
                    <RNImage source={{ uri: item.thumbnail }} style={{ width: 100, height: 160 }} resizeMode="cover" />
                  ) : (
                    <Text style={{ color: GOLD, fontSize: 30 }}>📰</Text>
                  )}
                  <View style={{ position: "absolute", top: 8, left: 8, backgroundColor: "#CC0000", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 8, fontWeight: "900", color: "#fff" }}>News</Text>
                  </View>
                </View>
                <Text style={{ width: 100, fontSize: 10, color: "#bbb", fontWeight: "600", marginTop: 6, textAlign: "center" }} numberOfLines={2}>{item.title}</Text>
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>
        

      {/* SHORTS */}
        <View style={{ paddingHorizontal: 3, marginTop: 12, marginBottom: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <View style={{ width: 3, height: 18, backgroundColor: GOLD, borderRadius: 2, marginLeft: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}>شورتس</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(shortsVideos.length > 0 ? shortsVideos : shorts).map((item, i) => (
              <AnimatedCard key={i} style={{ marginLeft: 5, alignItems: "center" }}>
                <View style={{ width: 120, height: 190, borderRadius: 12, backgroundColor: NAVY3, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#4A90D9" , overflow: "hidden" }}>
                  {item.thumbnail ? (
                    <RNImage source={{ uri: item.thumbnail }} style={{ width: 100, height: 160 }} resizeMode="cover" />
                  ) : (
                    <Text style={{ fontSize: 28, fontWeight: "900", color: item.color, opacity: 0.2 }}>{item.initials}</Text>
                  )}
                  <View style={{ position: "absolute", width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: "#fff", fontSize: 12 }}>▶</Text>
                  </View>
                  <View style={{ position: "absolute", top: 8, left: 8, backgroundColor: GOLD, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 8, fontWeight: "900", color: "#000" }}>Short</Text>
                  </View>
                </View>
                <Text style={{ width: 100, fontSize: 10, color: "#bbb", fontWeight: "600", marginTop: 6, textAlign: "center" }} numberOfLines={2}>{item.title}</Text>
                <Text style={{ fontSize: 9, color: GOLD, marginTop: 2 }}>{item.creator}</Text>
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>

{/* ARTICLES */}
        <View style={{ paddingHorizontal: 3, marginTop: 16, marginBottom: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <View style={{ width: 3, height: 18, backgroundColor: GOLD, borderRadius: 2, marginLeft: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}>مقالات</Text>
          </View>
          <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false} nestedScrollEnabled={true}>
{(newsArticles.length > 0 ? newsArticles : Array(5).fill({})).map((item, i) => (
            <AnimatedCard key={i} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: "row", backgroundColor: NAVY3, borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: `${GOLD}40` }}>
                {item.thumbnail ? (
                  <RNImage source={{ uri: item.thumbnail }} style={{ width: 110, height: 80 }} resizeMode="cover" />
                ) : (
                  <View style={{ width: 110, height: 80, backgroundColor: "#1a1a1a", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 24 }}>📰</Text>
                  </View>
                )}
                <View style={{ flex: 1, padding: 10, justifyContent: "center" }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff", textAlign: "right" }} numberOfLines={2}>{item.title}</Text>
                  <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 6 }}>
                    <View style={{ backgroundColor: "#CC0000", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                      <Text style={{ fontSize: 8, fontWeight: "900", color: "#fff" }}>مقال</Text>
                    </View>
                  </View>
                </View>
              </View>
            </AnimatedCard>
          ))}
          </ScrollView>
        </View>

        {/* TOP 10 */}
        <View style={{ paddingHorizontal: 3, marginTop: 12, marginBottom: -40 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <View style={{ width: 3, height: 18, backgroundColor: GOLD, borderRadius: 2, marginLeft: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}>الأكثر مشاهدة</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(topVideos.length > 0 ? topVideos : Array(9).fill({})).map((item, i) => (
              <AnimatedCard key={i} style={{ marginLeft: 2, width: 140 }} onPress={() => {
                incrementVideoView(item.videoId, item.title, item.thumbnail, item.creator);
                router.push({ pathname: "/video", params: { videoId: item.videoId, title: item.title } });
              }}>
                <View style={{ width: 130, height: 100, marginBottom: 4 }}>
                  <View style={{ position: "absolute", top: 0, left: 0, width: 120, height: 80, borderRadius: 3, backgroundColor: NAVY3, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: GOLD , overflow: "hidden" }}>
                    {item.thumbnail ? (
                      <RNImage source={{ uri: item.thumbnail }} style={{ width: 115, height: 80 }} resizeMode="cover" />
                    ) : (
                      <Text style={{ fontSize: 20, fontWeight: "900", color: GOLD, opacity: 0.3 }}>{item.creator}</Text>
                    )}
                    <View style={{ position: "absolute", top: 5, left: 5, backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                      <Text style={{ fontSize: 10 }}>⭐</Text>
                    </View>
                    <View style={{ position: "absolute", width: 22, height: 22, borderRadius: 11, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ color: "#fff", fontSize: 8 }}>▶</Text>
                    </View>
                  </View>
                  <View style={{ position: "absolute", bottom: -10, right: -17 }}>
                    <OutlineNumber number={["١","٢","٣","٤","٥","٦","٧","٨","٩"][i]} size={95} />
                  </View>
                </View>
                <Text style={{ fontSize: 13, color: "#bbb", fontWeight: "600", marginTop: 1, textAlign: "right", width: 140 }} numberOfLines={2}>{item.title}</Text>
     
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>

{/* SPORTS */}
        <View style={{ paddingHorizontal: 3, marginTop: 16, marginBottom: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <View style={{ width: 3, height: 18, backgroundColor: GOLD, borderRadius: 2, marginLeft: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}>رياضة</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(sportsArticles.length > 0 ? sportsArticles : Array(9).fill({})).map((item, i) => (
              <AnimatedCard key={i} style={{ marginLeft: 5, alignItems: "center" }}>
                <View style={{ width: 100, height: 160, borderRadius: 12, backgroundColor: NAVY3, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#66BB6A", overflow: "hidden" }}>
                  {item.thumbnail ? (
                    <RNImage source={{ uri: item.thumbnail }} style={{ width: 100, height: 160 }} resizeMode="cover" />
                  ) : (
                    <Text style={{ color: "#66BB6A", fontSize: 30 }}>⚽</Text>
                  )}
                  <View style={{ position: "absolute", top: 8, left: 8, backgroundColor: "#66BB6A", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 8, fontWeight: "900", color: "#fff" }}>رياضة</Text>
                  </View>
                </View>
                <Text style={{ width: 100, fontSize: 10, color: "#bbb", fontWeight: "600", marginTop: 6, textAlign: "center" }} numberOfLines={2}>{item.title}</Text>
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>

        {/* SUGGESTED */}
        <View style={{ paddingHorizontal: 3, marginTop: 16, marginBottom: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <View style={{ width: 3, height: 18, backgroundColor: GOLD, borderRadius: 2, marginLeft: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}>مقترحات</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {latestVideos
              .sort(() => Math.random() - 0.5)
              .slice(0, 9)
              .map((item, i) => (
              <AnimatedCard key={i} style={{ marginLeft: 5 }} onPress={() => {
                incrementVideoView(item.videoId, item.title, item.thumbnail, item.creator);
                router.push({ pathname: "/video", params: { videoId: item.videoId, title: item.title } });
              }}>
                <View style={{ width: 150, height: 90, borderRadius: 8, backgroundColor: NAVY3, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: `${GOLD}40`, overflow: "hidden" }}>
                  {item.thumbnail ? (
                    <RNImage source={{ uri: item.thumbnail }} style={{ width: 150, height: 90 }} resizeMode="cover" />
                  ) : null}
                  <View style={{ position: "absolute", top: 5, left: 5, backgroundColor: GOLD, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 8, fontWeight: "900", color: "#000" }}>لك</Text>
                  </View>
                  <View style={{ position: "absolute", width: 26, height: 26, borderRadius: 13, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: "#fff", fontSize: 10 }}>▶</Text>
                  </View>
                </View>
                <Text style={{ width: 150, fontSize: 11, color: "#bbb", fontWeight: "600", marginTop: 6 }} numberOfLines={2}>{item.title}</Text>
                <Text style={{ fontSize: 10, color: GOLD, marginTop: 2 }}>{item.creator}</Text>
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>

{/* DOSSIERS */}
        <View style={{ paddingHorizontal: 3, marginTop: 16, marginBottom: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            <View style={{ width: 3, height: 18, backgroundColor: GOLD, borderRadius: 2, marginLeft: 8 }} />
            <Text style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}>ملفات</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {dossiers.map((item, i) => (
              <AnimatedCard key={i} style={{ marginLeft: 5, alignItems: "center" }}>
                <View style={{ width: 100, height: 160, borderRadius: 12, backgroundColor: NAVY3, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: item.color, overflow: "hidden" }}>
                  <Text style={{ fontSize: 120, position: "absolute" }}>{item.icon}</Text>
                  <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(0,0,0,0.7)", padding: 8 }}>
                    <Text style={{ fontSize: 11, fontWeight: "900", color: "#fff", textAlign: "center" }}>{item.title}</Text>
                  </View>
                  <View style={{ position: "absolute", top: 8, left: 8, backgroundColor: item.color, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 8, fontWeight: "900", color: "#fff" }}>ملف</Text>
                  </View>
                </View>
                <Text style={{ width: 100, fontSize: 10, color: "#bbb", fontWeight: "600", marginTop: 6, textAlign: "center" }} numberOfLines={2}>{item.subtitle}</Text>
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>

      </ScrollView>

      {/* BOTTOM NAV */}
      <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(0,0,0,0.97)", borderTopWidth: 1, borderTopColor: "#111", flexDirection: "row", justifyContent: "space-around", paddingTop: 10, paddingBottom: 25 }}>
        {[{ icon: "🏠", label: "الرئيسية", id: "home" }, { icon: "🔍", label: "بحث", id: "search" }, { icon: "🔖", label: "قائمتي", id: "list" }, { icon: "👤", label: "حسابي", id: "profile" }].map(item => (
          <TouchableOpacity key={item.id} onPress={() => setActiveNav(item.id)} style={{ alignItems: "center" }}>
            <Text style={{ fontSize: 20 }}>{item.icon}</Text>
            <Text style={{ fontSize: 10, color: activeNav === item.id ? GOLD : "#444", fontWeight: activeNav === item.id ? "900" : "500", marginTop: 3 }}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}