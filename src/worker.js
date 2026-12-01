// Cloudflare Worker entry point: serves static assets from ./dist and edge-caches
// @SreyaAnnaOfficial's YouTube RSS feed at /api/videos so new occasional drops appear automatically.

const CHANNEL_ID = 'UCYWAfx2pZQyG6i6wBo7KnBw';
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

function extractTag(block, tag) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
  return match ? match[1].trim() : '';
}

function decodeXml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function handleVideosFeed() {
  try {
    const res = await fetch(FEED_URL, {
      cf: { cacheTtl: 3600, cacheEverything: true },
    });
    if (!res.ok) {
      return Response.json({ videos: [], source: 'fallback' }, { status: 200 });
    }

    const xml = await res.text();
    const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
      const block = m[1];
      const id = extractTag(block, 'yt:videoId');
      const title = decodeXml(extractTag(block, 'title'));
      const published = extractTag(block, 'published').slice(0, 10);
      const description = decodeXml(extractTag(block, 'media:description'));
      const viewsMatch = block.match(/statistics views="(\d+)"/);
      return {
        id,
        title,
        published,
        views: viewsMatch ? Number(viewsMatch[1]) : 0,
        description,
      };
    });

    return new Response(JSON.stringify({ videos, syncedAt: new Date().toISOString() }), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=1800, s-maxage=3600',
      },
    });
  } catch {
    return Response.json({ videos: [], source: 'fallback' }, { status: 200 });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/videos' && request.method === 'GET') {
      return handleVideosFeed();
    }
    return env.ASSETS.fetch(request);
  },
};
