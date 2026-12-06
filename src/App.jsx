import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { InquiryCard } from './components/InquiryCard';
import { Lightbox } from './components/Lightbox';
import { PlatformIcon } from './components/PlatformIcon';
import {
  ARTIST,
  COLLABORATIONS,
  GALLERY,
  PHOTO_PLACEHOLDERS,
  PORTFOLIO_PLACEHOLDERS,
  RELEASES,
  STUDIO,
  ytEmbed,
  ytThumb,
} from './data/sreya';
import './styles/site.css';

const PHOTO_CATEGORIES = ['All', 'Studio', 'Outdoor', 'Worship', 'Portraits'];

export default function App() {
  const [releases, setReleases] = useState(RELEASES);
  const [activeTrack, setActiveTrack] = useState(RELEASES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoFeed, setVideoFeed] = useState('official'); // 'official' | 'collabs'
  const [videoCategory, setVideoCategory] = useState('All');
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [photoCategory, setPhotoCategory] = useState('All');
  const [showExtendedBio, setShowExtendedBio] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const videoBandRef = useRef(null);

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

  const allSocials = useMemo(
    () => [...ARTIST.platforms, ...(ARTIST.extraSocials || [])],
    []
  );

  const filteredPhotos = useMemo(() => {
    if (photoCategory === 'All') return GALLERY;
    return GALLERY.filter((p) => p.category === photoCategory);
  }, [photoCategory]);

  const activeFeedList = videoFeed === 'official' ? releases : COLLABORATIONS;
  const videoCategories = useMemo(() => {
    const cats = Array.from(new Set(activeFeedList.map((v) => v.category).filter(Boolean)));
    return ['All', ...cats];
  }, [activeFeedList]);

  const filteredVideos = useMemo(() => {
    if (videoCategory === 'All') return activeFeedList;
    return activeFeedList.filter((v) => v.category === videoCategory);
  }, [activeFeedList, videoCategory]);

  const visibleVideos = showAllVideos ? filteredVideos : filteredVideos.slice(0, 6);

  const playAndScroll = (track) => {
    setActiveTrack(track);
    setIsPlaying(true);
    videoBandRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCloseLightbox = useCallback(() => setLightbox(null), []);
  const handleStepLightbox = useCallback((delta) => {
    setLightbox((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        index: (prev.index + delta + prev.items.length) % prev.items.length,
      };
    });
  }, []);

  const switchFeed = (nextFeed) => {
    setVideoFeed(nextFeed);
    setVideoCategory('All');
    setShowAllVideos(false);
  };

  return (
    <div className="site-root">
      {/* Floating Pill Header */}
      <header className="site-header">
        <div className="site-header-pill">
          <a href="#top" className="site-brand">
            <img src={ARTIST.avatar} alt={ARTIST.name} />
            <span>{ARTIST.name}</span>
          </a>

          <nav className="site-nav" aria-label="Primary navigation">
            <a href="#highlights">Highlights</a>
            <a href="#photos">Photos</a>
            <a href="#videos">YouTube</a>
            <a href="#studio">Audio Lounge</a>
            <a href="#events">Events &amp; Classes</a>
          </nav>

          <a href={ARTIST.subscribeUrl} target="_blank" rel="noreferrer" className="site-cta">
            Subscribe
          </a>
        </div>
      </header>

      <main>
        {/* Atmospheric Poster Hero */}
        <section id="top" className="site-hero">
          <div
            className="site-hero-bg"
            style={{ backgroundImage: `url(${ARTIST.featurePhoto})` }}
            aria-hidden="true"
          />
          <div className="site-hero-scrim" aria-hidden="true" />
          <div className="site-hero-inner">
            <div className="site-eyebrow">
              {ARTIST.tagline} · {ARTIST.location}
            </div>
            <h1 className="site-hero-title">{ARTIST.name}</h1>
            <div className="site-hero-ml">
              {ARTIST.malayalamName} · {ARTIST.handle}
            </div>
            <p className="site-hero-bio">{ARTIST.bio}</p>

            {showExtendedBio ? (
              <div className="site-hero-extended">
                <p>{ARTIST.extendedBio}</p>
                <ul className="site-highlights-list">
                  {ARTIST.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="site-hero-actions">
              <button
                type="button"
                className="site-btn-primary"
                onClick={() => playAndScroll(releases[0])}
              >
                ▶ Watch Latest Release
              </button>
              <a href="#studio" className="site-btn-ghost">
                Explore Audio Lounge Studio
              </a>
              <button
                type="button"
                className="site-btn-ghost"
                onClick={() => setShowExtendedBio((v) => !v)}
              >
                {showExtendedBio ? 'Hide Full Bio' : 'Read Full Bio'}
              </button>
            </div>

            <div className="site-socials-row" aria-label="Social and streaming platforms">
              {allSocials.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="site-social-pill"
                  title={`${s.name} — ${s.handle}`}
                >
                  <PlatformIcon id={s.id} size={14} />
                  <span>{s.name}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Bento Overview Mosaic */}
        <section id="highlights" className="site-wrap site-bento-section">
          <div className="site-bento-grid">
            <button
              type="button"
              className="site-bento-card site-bento-video"
              onClick={() => playAndScroll(releases[0])}
            >
              <img src={ytThumb(releases[0].id, 'hqdefault')} alt={releases[0].title} />
              <div className="site-bento-scrim">
                <span className="site-tag">LATEST YOUTUBE DROP · {releases[0].viewsLabel}</span>
                <h2>{releases[0].title}</h2>
                <p>{releases[0].note}</p>
              </div>
            </button>

            <button
              type="button"
              className="site-bento-card site-bento-photo"
              onClick={() => setLightbox({ items: GALLERY, index: 0 })}
            >
              <img src={ARTIST.featurePhoto} alt={ARTIST.name} />
              <div className="site-bento-scrim">
                <span className="site-tag">LISTENER REACH · SINCE 2017</span>
                <div className="site-bento-stats">
                  {ARTIST.stats.map((s) => (
                    <div key={s.label}>
                      <strong>{s.value}</strong>
                      <span>{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </button>

            <a href="#studio" className="site-bento-card site-bento-studio">
              <img src={STUDIO.logo} alt={STUDIO.name} className="site-bento-studio-logo" />
              <div>
                <span className="site-tag">RECORDING STUDIO</span>
                <h3>{STUDIO.name}</h3>
                <p>{STUDIO.address}</p>
                <span className="site-link-hint">Studio photos, gear &amp; booking ↓</span>
              </div>
            </a>

            <a href="#events" className="site-bento-card site-bento-ph">
              <span className="site-ph-badge">Placeholder · Upcoming &amp; Classes</span>
              <h3>Live Concerts &amp; Vocal Classes</h3>
              <p>{PORTFOLIO_PLACEHOLDERS.upcomingEvents[0].title}</p>
              <p style={{ opacity: 0.78 }}>{PORTFOLIO_PLACEHOLDERS.vocalClasses.schedule}</p>
            </a>
          </div>
        </section>

        {/* Photos Section */}
        <section id="photos" className="site-wrap site-band">
          <div className="site-band-head">
            <div>
              <div className="site-eyebrow">GALLERY</div>
              <h2 className="site-band-title">Photos — On Stage &amp; Behind the Mic</h2>
            </div>
            <div className="site-filter-pills" role="tablist" aria-label="Filter photos by category">
              {PHOTO_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={photoCategory === cat}
                  className={`site-chip ${photoCategory === cat ? 'is-active' : ''}`}
                  onClick={() => setPhotoCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="site-photo-mosaic">
            {filteredPhotos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                className={`site-photo-card ${idx === 0 ? 'is-featured' : ''}`}
                onClick={() => setLightbox({ items: filteredPhotos, index: idx })}
              >
                <img src={photo.src} alt={photo.caption} loading="lazy" />
                <div className="site-photo-overlay">
                  <span className="site-tag">{photo.category}</span>
                  <span>{photo.caption}</span>
                </div>
              </button>
            ))}

            {PHOTO_PLACEHOLDERS.map((ph) => (
              <div key={ph.id} className="site-ph-tile">
                <span className="site-ph-badge">Add Photo · {ph.category}</span>
                <strong>{ph.title}</strong>
                <p>{ph.caption}</p>
              </div>
            ))}
          </div>
        </section>

        {/* YouTube Videos Section */}
        <section id="videos" ref={videoBandRef} className="site-wrap site-band">
          <div className="site-band-head">
            <div>
              <div className="site-eyebrow">DISCOGRAPHY &amp; RELEASES</div>
              <h2 className="site-band-title">YouTube Videos</h2>
            </div>
            <div className="site-segmented" role="tablist" aria-label="Video feed switch">
              <button
                type="button"
                role="tab"
                aria-selected={videoFeed === 'official'}
                className={videoFeed === 'official' ? 'is-active' : ''}
                onClick={() => switchFeed('official')}
              >
                Official Channel ({releases.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={videoFeed === 'collabs'}
                className={videoFeed === 'collabs' ? 'is-active' : ''}
                onClick={() => switchFeed('collabs')}
              >
                Collaborations ({COLLABORATIONS.length})
              </button>
            </div>
          </div>

          <div className="site-theater">
            <div className="site-theater-screen">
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
                  className="site-theater-poster"
                  onClick={() => setIsPlaying(true)}
                >
                  <img
                    src={ytThumb(activeTrack.id, 'maxresdefault')}
                    onError={(e) => {
                      e.currentTarget.src = ytThumb(activeTrack.id, 'hqdefault');
                    }}
                    alt={activeTrack.title}
                  />
                  <div className="site-theater-scrim">
                    <div className="site-play-circle" aria-hidden="true">
                      ▶
                    </div>
                    <h3>{activeTrack.title}</h3>
                    <p>
                      {activeTrack.category} · {activeTrack.displayDate || activeTrack.partner} ·{' '}
                      {activeTrack.viewsLabel}
                    </p>
                  </div>
                </button>
              )}
            </div>

            <div className="site-theater-notes">
              <div>
                <span className="site-tag">ABOUT</span>
                <p>{activeTrack.note}</p>
              </div>
              <div>
                <span className="site-tag">VOCALS &amp; CREDITS</span>
                <p>
                  {activeTrack.credits?.singers ||
                    `Sreya Anna Joseph · ${activeTrack.partner || 'Official'}`}
                </p>
                {activeTrack.credits?.lyricsMusic ? (
                  <p className="site-note-sub">{activeTrack.credits.lyricsMusic}</p>
                ) : null}
              </div>
              <div>
                <span className="site-tag">STUDIO &amp; ARRANGEMENT</span>
                <p>{activeTrack.credits?.studio || activeTrack.partner || 'Official Release'}</p>
                {activeTrack.credits?.orchestration ? (
                  <p className="site-note-sub">{activeTrack.credits.orchestration}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="site-filter-pills" style={{ marginBottom: 16 }} role="tablist" aria-label="Filter videos by category">
            {videoCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={videoCategory === cat}
                className={`site-chip ${videoCategory === cat ? 'is-active' : ''}`}
                onClick={() => {
                  setVideoCategory(cat);
                  setShowAllVideos(false);
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="site-video-grid">
            {visibleVideos.map((v) => {
              const active = activeTrack.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setActiveTrack(v);
                    setIsPlaying(true);
                  }}
                  className={`site-video-card ${active ? 'is-active' : ''}`}
                >
                  <div className="site-video-thumb">
                    <img src={ytThumb(v.id)} alt={v.title} loading="lazy" />
                    <span className="site-video-badge">{v.category}</span>
                  </div>
                  <div className="site-video-body">
                    <div className="site-video-title">{v.title}</div>
                    <div className="site-video-meta">
                      {v.displayDate || v.partner} · {v.viewsLabel}
                    </div>
                  </div>
                </button>
              );
            })}

            <div className="site-ph-tile">
              <span className="site-ph-badge">Placeholder · Upcoming Premiere</span>
              <strong>{PORTFOLIO_PLACEHOLDERS.upcomingRelease.title}</strong>
              <p>{PORTFOLIO_PLACEHOLDERS.upcomingRelease.releaseDate}</p>
              <p style={{ opacity: 0.78 }}>{PORTFOLIO_PLACEHOLDERS.upcomingRelease.note}</p>
            </div>
          </div>

          {filteredVideos.length > 6 ? (
            <div className="site-center-row">
              <button
                type="button"
                className="site-btn-ghost"
                onClick={() => setShowAllVideos((s) => !s)}
              >
                {showAllVideos
                  ? 'Show Latest 6'
                  : `View All ${filteredVideos.length} Videos`}
              </button>
            </div>
          ) : null}
        </section>

        {/* Audio Lounge Recording Studio (Warm Stone Contrast Band) */}
        <section id="studio" className="site-studio-band">
          <div className="site-wrap">
            <div className="site-studio-head">
              <img src={STUDIO.logo} alt={STUDIO.name} className="site-studio-logo" />
              <div>
                <div className="site-studio-kicker">RECORDING STUDIO · {STUDIO.address}</div>
                <h2 className="site-studio-title">{STUDIO.name}</h2>
                <p className="site-studio-copy">{STUDIO.writeUp}</p>
                <p className="site-studio-copy" style={{ opacity: 0.85 }}>
                  {STUDIO.details}
                </p>
                <div className="site-studio-links">
                  <a
                    href={STUDIO.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="site-studio-pill"
                  >
                    <PlatformIcon id="youtube" size={14} />
                    <span>Audio Lounge YouTube ({STUDIO.channelHandle}) ↗</span>
                  </a>
                  <a
                    href={`tel:${ARTIST.contact.phone.replace(/\s+/g, '')}`}
                    className="site-studio-pill"
                  >
                    Studio Bookings: {ARTIST.contact.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>

            <div className="site-studio-photos">
              {STUDIO.photos.map((shot, idx) => (
                <button
                  key={shot.id}
                  type="button"
                  className="site-studio-shot"
                  onClick={() => setLightbox({ items: STUDIO.photos, index: idx })}
                >
                  <img src={shot.src} alt={shot.title} loading="lazy" />
                  <div>
                    <strong>{shot.title}</strong>
                    <span>{shot.caption}</span>
                  </div>
                </button>
              ))}
              {STUDIO.extraPhotoSlots.map((slot) => (
                <div key={slot.id} className="site-studio-ph">
                  <span className="site-ph-badge">Placeholder · Studio Photo</span>
                  <strong>{slot.title}</strong>
                  <span>{slot.caption}</span>
                </div>
              ))}
            </div>

            <div className="site-studio-fillers">
              <div className="site-studio-ph">
                <span className="site-ph-badge">Placeholder · Services &amp; Rates</span>
                <h3>Studio Sessions &amp; Packages</h3>
                <ul>
                  {STUDIO.services.map((s) => (
                    <li key={s.id}>
                      <strong>{s.name}</strong> — <em>{s.price}</em>
                      <div>{s.detail}</div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="site-studio-ph">
                <span className="site-ph-badge">Placeholder · Gear, Hours &amp; Engineers</span>
                <h3>Equipment &amp; Resident Team</h3>
                <p style={{ margin: '2px 0 8px', fontSize: 12.5 }}>{STUDIO.hoursPlaceholder}</p>
                <ul>
                  {STUDIO.gear.map((g) => (
                    <li key={g.id}>
                      <strong>{g.category}:</strong> {g.spec}
                    </li>
                  ))}
                </ul>
                <div className="site-crew-wrap">
                  {STUDIO.team.map((m) => (
                    <span key={m.name} className="site-crew-tag">
                      {m.name} ({m.role})
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <InquiryCard email={ARTIST.contact.email} phoneDisplay={ARTIST.contact.phoneDisplay} />
          </div>
        </section>

        {/* Events, Vocal Classes & Press Placeholders */}
        <section id="events" className="site-wrap site-band">
          <div className="site-band-head">
            <div>
              <div className="site-eyebrow">LIVE EVENTS, VOCAL CLASSES &amp; PRESS</div>
              <h2 className="site-band-title">Schedules &amp; Portfolio Highlights</h2>
            </div>
            <span className="site-ph-badge">Editable Placeholders · Update in src/data/sreya.js</span>
          </div>

          <div className="site-extras-grid">
            <div className="site-ph-tile">
              <span className="site-ph-badge">Placeholder · Upcoming Shows</span>
              <strong>Live Concerts &amp; Church Programs</strong>
              {PORTFOLIO_PLACEHOLDERS.upcomingEvents.map((ev) => (
                <div key={ev.id} style={{ marginTop: 8 }}>
                  <div>{ev.title}</div>
                  <small style={{ opacity: 0.72 }}>
                    {ev.date} · {ev.venue}
                  </small>
                </div>
              ))}
            </div>

            <div className="site-ph-tile">
              <span className="site-ph-badge">Placeholder · Vocal Training</span>
              <strong>{PORTFOLIO_PLACEHOLDERS.vocalClasses.heading}</strong>
              <p>{PORTFOLIO_PLACEHOLDERS.vocalClasses.schedule}</p>
              <p>{PORTFOLIO_PLACEHOLDERS.vocalClasses.focus}</p>
              <p>{PORTFOLIO_PLACEHOLDERS.vocalClasses.format}</p>
            </div>

            {PORTFOLIO_PLACEHOLDERS.pressAndAwards.map((p) => (
              <div key={p.id} className="site-ph-tile">
                <span className="site-ph-badge">Placeholder · {p.label}</span>
                <p>{p.quote}</p>
                <small style={{ opacity: 0.72 }}>{p.attribution}</small>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-wrap site-footer-inner">
          <div>
            <strong style={{ color: '#f6f1eb' }}>{ARTIST.name}</strong> · {STUDIO.shortName},{' '}
            {STUDIO.address}
          </div>
          <div className="site-footer-links">
            <a href={`mailto:${ARTIST.contact.email}`}>{ARTIST.contact.email}</a>
            <a href={`tel:${ARTIST.contact.phone.replace(/\s+/g, '')}`}>
              {ARTIST.contact.phoneDisplay}
            </a>
            {allSocials.slice(0, 4).map((p) => (
              <a key={p.name} href={p.url} target="_blank" rel="noreferrer">
                {p.name} ↗
              </a>
            ))}
          </div>
        </div>
      </footer>

      <Lightbox
        lightbox={lightbox}
        onClose={handleCloseLightbox}
        onStep={handleStepLightbox}
      />
    </div>
  );
}
