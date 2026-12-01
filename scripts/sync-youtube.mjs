// Build-time helper to pull the latest occasional uploads from @SreyaAnnaOfficial's public YouTube RSS feed.
// Usage: node scripts/sync-youtube.mjs

import { writeFileSync } from 'node:fs';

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

const res = await fetch(FEED_URL);
if (!res.ok) {
  throw new Error(`Failed to fetch YouTube RSS: ${res.status}`);
}
const xml = await res.text();
const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
  const block = m[1];
  const id = extractTag(block, 'yt:videoId');
  const title = decodeXml(extractTag(block, 'title'));
  const published = extractTag(block, 'published');
  const viewsMatch = block.match(/statistics views="(\d+)"/);
  return {
    id,
    title,
    published: published.slice(0, 10),
    views: viewsMatch ? Number(viewsMatch[1]) : null,
  };
});

writeFileSync(new URL('../src/data/latest-rss.json', import.meta.url), JSON.stringify(entries, null, 2) + '\n');
console.log(`Synced ${entries.length} YouTube releases from ${FEED_URL}`);
