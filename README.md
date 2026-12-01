# Sreya Anna Joseph — Official Static Website

Static website for devotional and playback singer **Sreya Anna Joseph** (`@SreyaAnnaOfficial`), ready for Git-connected **Cloudflare Workers Builds** (automatic build & deploy on every commit).

## Local Development

```bash
npm run dev
```

## Deploying via Cloudflare Console (Auto-Build on Commit)

1. Push this repository to **GitHub** or **GitLab**.
2. In the **Cloudflare Dashboard**, go to **Workers & Pages** → **Create** → **Import a repository**.
3. Authorize GitHub/GitLab and select your repository.
4. Use these build settings:
   - **Production branch:** `main`
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
5. Click **Save and Deploy**. Every commit pushed to `main` will automatically rebuild `dist/` and deploy the static site plus `/api/videos`.

## Updating Occasional YouTube Releases

1. **Automatic edge updates:** `src/worker.js` serves `/api/videos`, fetching and edge-caching `@SreyaAnnaOfficial`'s YouTube RSS feed (`UCYWAfx2pZQyG6i6wBo7KnBw`) so newly published videos appear at the top automatically.
2. **Build-time sync:** Run `npm run sync-videos` to pull the latest feed into `src/data/latest-rss.json`.
3. **Add Instagram / Facebook links:** Add entries to `extraSocials` in `src/data/sreya.js`.
