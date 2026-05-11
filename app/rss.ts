export async function fetchChannelVideos(channelId: string) {
  try {
    const proxyUrl = `https://younews-rss.ahmedsalama480.workers.dev?channelId=${channelId}`;
    const res = await fetch(proxyUrl);
    const text = await res.text();

    const results: any[] = [];
    const entryMatches = text.split("<entry>");
    
    for (let i = 1; i < entryMatches.length; i++) {
      const entry = entryMatches[i];
      
      const videoIdMatch = entry.match(/<yt:videoId>(.+?)<\/yt:videoId>/);
      const titleMatch = entry.match(/<title>(.+?)<\/title>/);
      const thumbnailMatch = entry.match(/media:thumbnail url="(.+?)"/);
      
      if (videoIdMatch) {
        const videoId = videoIdMatch[1];
        results.push({
          videoId,
          title: titleMatch ? titleMatch[1] : "",
          thumbnail: thumbnailMatch ? thumbnailMatch[1] : `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
          published: "",
        });
      }
    }
    
    return results;
  } catch (e) {
    return [];
  }
}
export async function fetchNewsArticles(rssFeedUrl: string) {
  try {
    const proxyUrl = `https://younews-rss.ahmedsalama480.workers.dev?url=${encodeURIComponent(rssFeedUrl)}`;
    const res = await fetch(proxyUrl);
    const text = await res.text();

    const results: any[] = [];
    const itemMatches = text.split("<item>");
    
    for (let i = 1; i < itemMatches.length; i++) {
      const item = itemMatches[i];
      
      const titleMatch = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || item.match(/<title>(.*?)<\/title>/);
      const linkMatch = item.match(/<link>(.*?)<\/link>/);
      const imgMatch = item.match(/<media:thumbnail[^>]+url="([^"]+)"/) || item.match(/<enclosure[^>]+url="([^"]+)"/);
      
      if (titleMatch && linkMatch) {
        const articleLink = linkMatch[1] || "";
        let thumbnail = imgMatch ? imgMatch[1] : "";
        
        // لو مفيش صورة نجيبها من الصفحة
        if (!thumbnail && articleLink) {
          try {
            const imgRes = await fetch(`https://younews-rss.ahmedsalama480.workers.dev?article=${encodeURIComponent(articleLink)}`);
            const imgData = await imgRes.json();
            thumbnail = imgData.image || "";
          } catch (e) {}
        }
        
        results.push({
          title: titleMatch[1] || "",
          link: articleLink,
          thumbnail,
        });
      }
    }
    
    return results;
  } catch (e) {
    return [];
  }
}