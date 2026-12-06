import { useEffect } from 'react';

/**
 * Fullscreen photo/studio lightbox with keyboard navigation (Escape, ArrowLeft, ArrowRight).
 */
export function Lightbox({ lightbox, onClose, onStep }) {
  useEffect(() => {
    if (!lightbox) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightbox, onClose, onStep]);

  if (!lightbox) return null;
  const item = lightbox.items[lightbox.index];
  if (!item) return null;

  return (
    <div
      className="site-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.title || item.caption}
      onClick={onClose}
    >
      <div className="site-lightbox-inner" onClick={(e) => e.stopPropagation()}>
        <img src={item.src} alt={item.title || item.caption} className="site-lightbox-img" />
        <div className="site-lightbox-bar">
          <div>
            <div className="site-lightbox-title">{item.title || item.caption}</div>
            {item.title && item.caption ? (
              <div className="site-lightbox-cap">{item.caption}</div>
            ) : null}
            <div className="site-lightbox-count">
              {lightbox.index + 1} / {lightbox.items.length}
            </div>
          </div>
          <div className="site-lightbox-actions">
            <button
              type="button"
              className="site-lightbox-btn"
              onClick={() => onStep(-1)}
            >
              ← Prev
            </button>
            <button
              type="button"
              className="site-lightbox-btn"
              onClick={() => onStep(1)}
            >
              Next →
            </button>
            <button type="button" className="site-lightbox-btn" onClick={onClose}>
              Close ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
