import { useEffect, useRef, useState } from 'react';
import { ARTIST, COLLABORATIONS, GALLERY, RELEASES, STUDIO, ytEmbed, ytThumb } from './data/sreya';
import './styles/site.css';

function PlatformIcon({ id }) {
  if (id === 'facebook') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
      </svg>
    );
  }
  if (id === 'instagram') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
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
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const stageRef = useRef(null);

  // Merge newly published YouTube RSS drops from /api/videos when deployed on Cloudflare.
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

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') {
        setLightbox((prev) => ({
          ...prev,
          index: (prev.index + 1) % prev.items.length,
        }));
      }
      if (e.key === 'ArrowLeft') {
        setLightbox((prev) => ({
          ...prev,
          index: (prev.index - 1 + prev.items.length) % prev.items.length,
        }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const selectTrack = (track) => {
    setActiveTrack(track);
    setIsPlaying(true);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const allSocials = [...ARTIST.platforms, ...(ARTIST.extraSocials || [])];
  const visibleVideos = showAllVideos ? releases : releases.slice(0, 6);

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
            <a href="#videos">YouTube Videos</a>
            <a href="#gallery">Gallery</a>
            <a href="#studio">Audio Lounge</a>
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
            <img src={ARTIST.featurePhoto} alt={ARTIST.name} />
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

            {ARTIST.contact && (
              <div className="site-contact-strip">
                <span>
                  <strong style={{ color: '#f4efe6' }}>Bookings &amp; Classes:</strong>{' '}
                  {ARTIST.contact.services}
                </span>
                <a href={`mailto:${ARTIST.contact.email}`}>{ARTIST.contact.email}</a>
                <a href={`tel:${ARTIST.contact.phone.replace(/\s+/g, '')}`}>{ARTIST.contact.phoneDisplay}</a>
              </div>
            )}
          </div>
        </section>

        {/* Section 1: YouTube Videos */}
        <section id="videos" ref={stageRef} className="site-stage-section">
          <div className="site-stage-eyebrow">
            <span>
              {activeTrack.id === releases[0]?.id ? 'Latest YouTube Release' : 'Now Playing'} ·{' '}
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

        <section className="site-section" style={{ marginTop: 18 }}>
          <div className="site-section-head">
            <div>
              <h2 className="site-section-title">Latest YouTube Videos</h2>
              <span className="site-section-hint">
                Auto-synced from {ARTIST.handle} · Click any release to watch above
              </span>
            </div>
            {releases.length > 6 && (
              <button
                type="button"
                className="site-toggle-btn"
                onClick={() => setShowAllVideos((v) => !v)}
              >
                {showAllVideos ? 'Show Latest 6' : `View All Videos (${releases.length})`}
              </button>
            )}
          </div>

          <div className="site-reel">
            {visibleVideos.map((item) => {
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

        {/* Section 2: Gallery (Simple Pics & Captions) */}
        <section id="gallery" className="site-section">
          <div className="site-section-head">
            <div>
              <h2 className="site-section-title">Gallery</h2>
              <span className="site-section-hint">Moments on stage &amp; behind the mic</span>
            </div>
          </div>

          <div className="site-gallery-grid">
            {GALLERY.map((item) => (
              <figure key={item.id} className="site-gallery-figure">
                <img src={item.src} alt={item.caption} loading="lazy" />
                <figcaption className="site-gallery-caption">{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Section 3: Audio Lounge Recording Studio */}
        <section id="studio" className="site-section">
          <div className="site-studio-card">
            <div className="site-studio-header">
              <img src={STUDIO.logo} alt={STUDIO.name} className="site-studio-logo" />
              <div>
                <div className="site-eyebrow" style={{ marginBottom: 6 }}>
                  Recording Studio · {STUDIO.address}
                </div>
                <h2 className="site-section-title" style={{ fontSize: 32, marginBottom: 8 }}>
                  {STUDIO.name}
                </h2>
                <p className="site-bio-copy" style={{ fontSize: 14.5, marginBottom: 8 }}>
                  {STUDIO.writeUp}
                </p>
                <p className="site-bio-copy" style={{ fontSize: 13.5, color: '#b7aa96', marginBottom: 14 }}>
                  {STUDIO.details}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  <a
                    href={STUDIO.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="site-social-pill"
                  >
                    <PlatformIcon id="youtube" />
                    <span>Audio Lounge Studio YouTube</span>
                    <span style={{ color: '#9e8f7a', fontSize: 11.5 }}>{STUDIO.channelHandle} ↗</span>
                  </a>
                  <a
                    href={`mailto:${ARTIST.contact.email}?subject=Audio%20Lounge%20Studio%20Booking`}
                    className="site-social-pill"
                  >
                    <span>Studio Bookings: {ARTIST.contact.phoneDisplay}</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="site-studio-grid">
              {STUDIO.photos.map((shot, idx) => (
                <button
                  key={shot.id}
                  type="button"
                  className="site-studio-shot"
                  onClick={() => setLightbox({ items: STUDIO.photos, index: idx })}
                >
                  <img src={shot.src} alt={shot.title} loading="lazy" />
                  <div className="site-studio-shot-cap">
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{shot.title}</div>
                    <div style={{ fontSize: 12, color: '#a99b87' }}>{shot.caption}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Notable Collaborations */}
        <section id="collaborations" className="site-section">
          <div className="site-section-head">
            <div>
              <h2 className="site-section-title">Notable Collaborations &amp; Classics</h2>
              <span className="site-section-hint">
                Match Point Faith · D-Musics · Manorama Music · Ursalem Creations
              </span>
            </div>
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
          <strong style={{ color: '#f4efe6' }}>{ARTIST.name}</strong> · {STUDIO.shortName},{' '}
          {STUDIO.address}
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

      {lightbox && (
        <div
          className="site-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.items[lightbox.index].title}
          onClick={() => setLightbox(null)}
        >
          <div className="site-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightbox.items[lightbox.index].src}
              alt={lightbox.items[lightbox.index].title}
              className="site-lightbox-img"
            />
            <div className="site-lightbox-bar">
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>
                  {lightbox.items[lightbox.index].title}
                </div>
                <div style={{ fontSize: 13, color: '#bfb3a0', marginTop: 3 }}>
                  {lightbox.items[lightbox.index].caption}
                </div>
              </div>
              <div className="site-lightbox-actions">
                <button
                  type="button"
                  className="site-lightbox-btn"
                  onClick={() =>
                    setLightbox((prev) => ({
                      ...prev,
                      index: (prev.index - 1 + prev.items.length) % prev.items.length,
                    }))
                  }
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="site-lightbox-btn"
                  onClick={() =>
                    setLightbox((prev) => ({
                      ...prev,
                      index: (prev.index + 1) % prev.items.length,
                    }))
                  }
                >
                  Next →
                </button>
                <button
                  type="button"
                  className="site-lightbox-btn"
                  onClick={() => setLightbox(null)}
                >
                  Close ✕
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
