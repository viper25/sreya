import { useEffect, useRef, useState } from 'react';
import { ARTIST, COLLABORATIONS, RELEASES, ytEmbed, ytThumb } from './data/sreya';
import './styles/site.css';

function PlatformIcon({ id }) {
  if (id === 'youtube' || id === 'ytmusic') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    );
  }
  if (id === 'spotify') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 1.5A10.5 10.5 0 1 0 22.5 12 10.5 10.5 0 0 0 12 1.5zm4.8 15.1a.65.65 0 0 1-.9.2c-2.5-1.5-5.6-1.9-9.3-1a.65.65 0 1 1-.3-1.3c4-.9 7.5-.5 10.3 1.2a.65.65 0 0 1 .2.9zm1.3-2.8a.8.8 0 0 1-1.1.3c-2.8-1.7-7.1-2.2-10.4-1.2a.8.8 0 0 1-.5-1.5c3.8-1.2 8.5-.6 11.7 1.3a.8.8 0 0 1 .3 1.1zm.1-3c-3.4-2-9-2.2-12.2-1.2a.95.95 0 1 1-.6-1.8c3.7-1.1 9.9-.9 13.8 1.4a.95.95 0 0 1-1 1.6z" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

export default function App() {
  const [releases, setReleases] = useState(RELEASES);
  const [activeTrack, setActiveTrack] = useState(RELEASES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const stageRef = useRef(null);

  // Progressive enhancement: when deployed on Cloudflare Pages, /api/videos merges any newer YouTube RSS drops automatically.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/videos')
      .then((res) => {
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return null;
        return res.json();
      })
      .then((payload) => {
        if (cancelled || !payload?.videos?.length) return;
        const knownIds = new Set(RELEASES.map((r) => r.id));
        const fresh = payload.videos
          .filter((v) => v.id && !knownIds.has(v.id))
          .map((v) => ({
            id: v.id,
            title: v.title,
            album: 'New YouTube Release',
            published: v.published,
            displayDate: v.published,
            category: 'Devotional',
            views: v.views || 0,
            viewsLabel: v.views ? `${v.views.toLocaleString()} views` : 'New release',
            channel: 'Sreya Anna Joseph (Official)',
            credits: {
              singers: 'Sreya Anna Joseph',
              lyricsMusic: 'See YouTube description',
              orchestration: 'Official Upload',
              studio: '@SreyaAnnaOfficial',
            },
            note: v.description?.slice(0, 180) || 'Newly published release on @SreyaAnnaOfficial.',
          }));
        if (fresh.length > 0) {
          const merged = [...fresh, ...RELEASES];
          setReleases(merged);
          setActiveTrack(merged[0]);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const selectTrack = (track) => {
    setActiveTrack(track);
    setIsPlaying(true);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const allSocials = [...ARTIST.platforms, ...(ARTIST.extraSocials || [])];

  return (
    <div className="site-root">
      <header className="site-header">
        <div className="site-header-inner">
          <a href="#about" className="site-brand">
            <img src={ARTIST.avatar} alt={ARTIST.name} className="site-avatar-sm" />
            <div>
              <div className="site-brand-name">{ARTIST.name}</div>
              <div className="site-brand-sub">{ARTIST.location}</div>
            </div>
          </a>

          <nav className="site-nav" aria-label="Primary navigation">
            <a href="#about">About</a>
            <a href="#stage">Featured Video</a>
            <a href="#releases">Releases</a>
            <a href="#collaborations">Collaborations</a>
          </nav>

          <div className="site-header-right">
            {allSocials.slice(0, 3).map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="site-icon-btn"
                title={`${s.name} — ${s.handle}`}
                aria-label={s.name}
              >
                <PlatformIcon id={s.id} />
              </a>
            ))}
            <a href={ARTIST.subscribeUrl} target="_blank" rel="noreferrer" className="site-cta-btn">
              Subscribe
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Artist Write-up & Socials Hero */}
        <section id="about" className="site-hero">
          <div className="site-portrait-frame">
            <img src={ARTIST.avatar} alt={ARTIST.name} />
            <div className="site-portrait-tag">
              <span>{ARTIST.handle}</span>
              <span style={{ color: '#d4a853' }}>Since 2017</span>
            </div>
          </div>

          <div>
            <div className="site-eyebrow">{ARTIST.tagline}</div>
            <h1 className="site-hero-title">{ARTIST.name}</h1>
            <div className="site-hero-ml">
              {ARTIST.malayalamName} · {ARTIST.location}
            </div>

            <p className="site-bio-copy">{ARTIST.bio}</p>
            <p className="site-bio-copy" style={{ color: '#bfb3a0', fontSize: 14 }}>
              {ARTIST.extendedBio}
            </p>

            <ul className="site-highlights-inline">
              {ARTIST.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className="site-socials-bar" aria-label="Social and streaming links">
              {allSocials.map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="site-social-pill"
                >
                  <PlatformIcon id={p.id} />
                  <span>{p.name}</span>
                  <span style={{ color: '#9e8f7a', fontSize: 11.5 }}>{p.handle} ↗</span>
                </a>
              ))}
            </div>

            <div className="site-stats-strip">
              {ARTIST.stats.map((s) => (
                <div key={s.label}>
                  <div className="site-stat-val">{s.value}</div>
                  <div className="site-stat-lbl">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Main Video Screening Stage */}
        <section id="stage" ref={stageRef} className="site-stage-section">
          <div className="site-stage-eyebrow">
            <span>
              {activeTrack.id === releases[0]?.id ? 'Latest YouTube Release' : 'Featured Screening'} ·{' '}
              {activeTrack.category}
            </span>
            <span>
              {activeTrack.displayDate || activeTrack.partner} · {activeTrack.viewsLabel}
            </span>
          </div>

          <div className="site-stage-frame">
            {isPlaying ? (
              <iframe
                key={activeTrack.id}
                src={ytEmbed(activeTrack.id, true)}
                title={activeTrack.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                className="site-poster-btn"
                onClick={() => setIsPlaying(true)}
              >
                <img
                  src={ytThumb(activeTrack.id, 'maxresdefault')}
                  onError={(e) => {
                    e.currentTarget.src = ytThumb(activeTrack.id, 'hqdefault');
                  }}
                  alt={activeTrack.title}
                  className="site-poster-img"
                />
                <div className="site-poster-overlay">
                  <div className="site-play-circle" aria-hidden="true">
                    ▶
                  </div>
                  <h2 className="site-stage-title">{activeTrack.title}</h2>
                  <p className="site-stage-sub">
                    {activeTrack.album || activeTrack.partner} · Click to watch on stage
                  </p>
                </div>
              </button>
            )}
          </div>

          <div className="site-liner-notes">
            <div>
              <div className="site-liner-label">About This Release</div>
              <div className="site-liner-value">{activeTrack.note}</div>
            </div>
            <div>
              <div className="site-liner-label">Vocals &amp; Composition</div>
              <div className="site-liner-value">
                {activeTrack.credits?.singers || `Sreya Anna Joseph · ${activeTrack.partner}`}
                {activeTrack.credits?.lyricsMusic ? (
                  <div style={{ color: '#b7aa96', marginTop: 4 }}>{activeTrack.credits.lyricsMusic}</div>
                ) : null}
              </div>
            </div>
            <div>
              <div className="site-liner-label">Studio &amp; Arrangement</div>
              <div className="site-liner-value">
                {activeTrack.credits?.orchestration || 'Official Release'}
                {activeTrack.credits?.studio ? (
                  <div style={{ color: '#b7aa96', marginTop: 4 }}>{activeTrack.credits.studio}</div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* Official Channel Releases Reel */}
        <section id="releases" className="site-section">
          <div className="site-section-head">
            <h2 className="site-section-title">Recent Official Releases</h2>
            <span className="site-section-hint">
              Auto-updated from {ARTIST.handle} · Click any release to watch above
            </span>
          </div>

          <div className="site-reel">
            {releases.map((item) => {
              const active = activeTrack.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTrack(item)}
                  className={`site-reel-card ${active ? 'is-active' : ''}`}
                >
                  <div className="site-reel-thumb">
                    <img src={ytThumb(item.id)} alt={item.title} loading="lazy" />
                    <span className="site-reel-badge">{item.category}</span>
                  </div>
                  <div className="site-reel-body">
                    <div className="site-reel-title">{item.title}</div>
                    <div className="site-reel-meta">
                      {item.displayDate} · {item.viewsLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Notable Collaborations */}
        <section id="collaborations" className="site-section">
          <div className="site-section-head">
            <h2 className="site-section-title">Notable Collaborations &amp; Classics</h2>
            <span className="site-section-hint">Match Point Faith · D-Musics · Manorama Music</span>
          </div>

          <div className="site-collab-strip">
            {COLLABORATIONS.map((c) => {
              const active = activeTrack.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectTrack(c)}
                  className={`site-collab-btn ${active ? 'is-active' : ''}`}
                >
                  <img src={ytThumb(c.id)} alt={c.title} loading="lazy" />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{c.title}</div>
                    <div style={{ fontSize: 12, color: '#d4a853' }}>
                      {c.partner} · {c.viewsLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div>
          <strong style={{ color: '#f4efe6' }}>{ARTIST.name}</strong> · {ARTIST.tagline} ·{' '}
          {ARTIST.location}
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {allSocials.map((p) => (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#d4a853', textDecoration: 'none' }}
            >
              {p.name} ↗
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}
