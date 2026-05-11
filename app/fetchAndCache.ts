import { db } from "./firebase";
import { ref, set, get } from "firebase/database";

const YOUTUBE_API_KEY = "AIzaSyBOtNV0l8-uHznJvpAV-Z-r64jhQBpeP_c";
const CACHE_DURATION = 60 * 60 * 1000; // ساعة واحدة

export async function fetchAndCacheVideos(channels: { channelId: string; name: string; tag: string; color: string }[], cacheKey: string) {
  try {
    // نشوف لو عندنا بيانات محفوظة في Firebase
    const cacheRef = ref(db, `cache/${cacheKey}`);
    const snapshot = await get(cacheRef);

    if (snapshot.exists()) {
      const cached = snapshot.val();
      const now = Date.now();
      // لو البيانات أقل من ساعة قديمة نرجعها
      if (now - cached.timestamp < CACHE_DURATION) {
        return cached.data;
      }
    }

    // لو مفيش بيانات أو قديمة نجيب من YouTube
    const results = [];
    for (const ch of channels) {
      try {
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${ch.channelId}&maxResults=1&order=date&type=video&key=${YOUTUBE_API_KEY}`
        );
        const data = await res.json();
        if (data.items && data.items[0]) {
          const item = data.items[0];
          results.push({
            title: item.snippet.title,
            sub: ch.name,
            tag: ch.tag,
            color: ch.color,
            thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium.url,
            videoId: item.id.videoId,
          });
        }
      } catch (e) {}
    }

    // نحفظ في Firebase
    await set(cacheRef, {
      timestamp: Date.now(),
      data: results,
    });

    return results;
  } catch (e) {
    return [];
  }
}