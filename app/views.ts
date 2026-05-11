import { db } from "./firebase";
import { ref, set, get, push, query, orderByChild, limitToLast } from "firebase/database";

export async function incrementVideoView(videoId: string, title: string, thumbnail: string, creator: string) {
  try {
    const videoRef = ref(db, `views/${videoId}`);
    const snapshot = await get(videoRef);
    
    if (snapshot.exists()) {
      const current = snapshot.val();
      await set(videoRef, {
        ...current,
        views: (current.views || 0) + 1,
      });
    } else {
      await set(videoRef, {
        videoId,
        title,
        thumbnail,
        creator,
        views: 1,
      });
    }
  } catch (e) {}
}

export async function getTopVideos(limit: number = 10) {
  try {
    const viewsRef = ref(db, "views");
    const topQuery = query(viewsRef, orderByChild("views"), limitToLast(limit));
    const snapshot = await get(topQuery);
    
    if (!snapshot.exists()) return [];
    
    const videos: any[] = [];
    snapshot.forEach((child) => {
      videos.unshift(child.val());
    });
    
    return videos;
  } catch (e) {
    return [];
  }
}