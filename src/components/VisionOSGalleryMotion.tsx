import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

export interface Photo {
  src: string;
  alt: string;
  caption?: string;
}

interface Props {
  photos: Photo[];
  initialCount?: number;
}

export default function VisionOSGalleryMotion({ photos, initialCount = 8 }: Props) {
  const [showAll, setShowAll] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visiblePhotos = showAll ? photos : photos.slice(0, initialCount);

  const close = useCallback(() => {
    setIsZoomed(false);
    setSelectedIndex(null);
  }, []);

  const prev = useCallback(() => {
    setIsZoomed(false);
    setSelectedIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
  }, [photos.length]);

  const next = useCallback(() => {
    setIsZoomed(false);
    setSelectedIndex((i) => (i === null ? null : (i + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isZoomed) setIsZoomed(false);
        else close();
      } else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, isZoomed, close, prev, next]);

  const lightbox = (
    <AnimatePresence>
      {selectedIndex !== null && (
        <motion.div
          className={`vgm-lightbox ${isZoomed ? "is-zoomed" : ""}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => (isZoomed ? setIsZoomed(false) : close())}
          role="dialog"
          aria-modal="true"
          aria-label="Visionneuse de photos"
        >
          <button
            type="button"
            className="vgm-lb-btn vgm-lb-close"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            aria-label="Fermer"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {!isZoomed && (
            <>
              <button
                type="button"
                className="vgm-lb-btn vgm-lb-prev"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                aria-label="Photo précédente"
              >
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <path
                    d="M15 6L9 12L15 18"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
              </button>

              <button
                type="button"
                className="vgm-lb-btn vgm-lb-next"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                aria-label="Photo suivante"
              >
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <path
                    d="M9 6L15 12L9 18"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
              </button>
            </>
          )}

          <motion.figure
            className={`vgm-lb-figure ${isZoomed ? "is-zoomed" : ""}`}
            onClick={(e) => e.stopPropagation()}
            key={photos[selectedIndex].src}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -12 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
          >
            <img
              src={photos[selectedIndex].src}
              alt={photos[selectedIndex].alt}
              className={`vgm-lb-image ${isZoomed ? "is-zoomed" : ""}`}
              onClick={() => setIsZoomed((z) => !z)}
              title={isZoomed ? "Cliquer pour réduire" : "Cliquer pour agrandir"}
            />
            {!isZoomed && (
              <figcaption className="vgm-lb-caption">
                <span>
                  {photos[selectedIndex].caption || photos[selectedIndex].alt}
                </span>
                <span className="vgm-lb-counter">
                  {selectedIndex + 1} / {photos.length}
                </span>
              </figcaption>
            )}
          </motion.figure>

          {!isZoomed && (
            <div className="vgm-lb-thumbs" onClick={(e) => e.stopPropagation()}>
              {photos.map((p, i) => (
                <button
                  key={p.src}
                  type="button"
                  className={`vgm-lb-thumb ${i === selectedIndex ? "is-active" : ""}`}
                  onClick={() => {
                    setIsZoomed(false);
                    setSelectedIndex(i);
                  }}
                  aria-label={`Photo ${i + 1}`}
                >
                  <img src={p.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="vgm-wrapper">
      <motion.div layout className="vgm-grid">
        <AnimatePresence>
          {visiblePhotos.map((photo, index) => (
            <motion.button
              key={photo.src}
              layout
              layoutId={`photo-card-${index}`}
              type="button"
              className="vgm-item"
              onClick={() => {
                setIsZoomed(false);
                setSelectedIndex(index);
              }}
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 24,
                delay: Math.min(index * 0.04, 0.3),
              }}
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.98 }}
              aria-label={`Ouvrir la photo ${index + 1} sur ${photos.length}`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
                className="vgm-img"
              />
              <span className="vgm-overlay" aria-hidden="true" />
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {photos.length > initialCount && (
        <div className="vgm-actions">
          <motion.button
            type="button"
            className="vgm-toggle-btn"
            onClick={() => setShowAll((v) => !v)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            {showAll
              ? "Réduire la galerie"
              : `Voir toutes les photos (${photos.length})`}
          </motion.button>
        </div>
      )}

      {mounted ? createPortal(lightbox, document.body) : null}

      <style>{`
        .vgm-wrapper { width: 100%; }
        .vgm-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 18px;
        }
        .vgm-item {
          position: relative;
          display: block;
          width: 100%;
          aspect-ratio: 4 / 3;
          padding: 0;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 16px;
          overflow: hidden;
          background: rgba(14, 30, 58, 0.6);
          cursor: pointer;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
        }
        .vgm-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .vgm-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(6, 26, 58, 0) 55%, rgba(6, 26, 58, 0.45) 100%);
          pointer-events: none;
        }
        .vgm-actions {
          display: flex;
          justify-content: center;
          margin-top: 28px;
        }
        .vgm-toggle-btn {
          padding: 12px 26px;
          border-radius: 999px;
          border: 1px solid rgba(56, 189, 248, 0.4);
          background: rgba(14, 30, 58, 0.72);
          color: #f8fafc;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
        }
        .vgm-lightbox {
          position: fixed;
          inset: 0;
          z-index: 100000;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          padding: 28px 24px 20px;
          background: rgba(4, 14, 32, 0.94);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          overflow: auto;
        }
        .vgm-lightbox.is-zoomed {
          padding: 16px;
          cursor: zoom-out;
        }
        .vgm-lb-figure {
          margin: 0;
          max-width: min(92vw, 1180px);
          max-height: 78vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }
        .vgm-lb-figure.is-zoomed {
          max-width: 98vw;
          max-height: 94vh;
        }
        .vgm-lb-image {
          max-width: 100%;
          max-height: 70vh;
          border-radius: 16px;
          object-fit: contain;
          border: 1px solid rgba(255, 255, 255, 0.16);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
          cursor: zoom-in;
          transition: transform 220ms ease, max-height 220ms ease;
        }
        .vgm-lb-image.is-zoomed {
          max-width: 96vw;
          max-height: 92vh;
          border-radius: 10px;
          cursor: zoom-out;
        }
        .vgm-lb-caption {
          display: flex;
          align-items: center;
          gap: 14px;
          color: #e2e8f0;
          font-size: 0.92rem;
        }
        .vgm-lb-counter {
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(56, 189, 248, 0.18);
          color: #7dd3fc;
          font-weight: 600;
          font-size: 0.82rem;
        }
        .vgm-lb-btn {
          position: fixed;
          z-index: 100002;
          width: 46px;
          height: 46px;
          padding: 0;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(15, 23, 42, 0.65);
          color: #f8fafc;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          transition: background 180ms ease, transform 180ms ease;
        }
        .vgm-lb-btn:hover { background: rgba(248, 250, 252, 0.24); transform: scale(1.08); }
        .vgm-lb-close { top: 20px; right: 20px; }
        .vgm-lb-prev { left: 20px; top: 50%; transform: translateY(-50%); }
        .vgm-lb-next { right: 20px; top: 50%; transform: translateY(-50%); }
        .vgm-lb-prev:hover { transform: translateY(-50%) scale(1.08); }
        .vgm-lb-next:hover { transform: translateY(-50%) scale(1.08); }
        .vgm-lb-thumbs {
          display: flex;
          gap: 8px;
          max-width: min(92vw, 900px);
          overflow-x: auto;
          padding: 6px 4px;
        }
        .vgm-lb-thumb {
          flex: 0 0 64px;
          height: 46px;
          padding: 0;
          border-radius: 8px;
          overflow: hidden;
          border: 2px solid transparent;
          opacity: 0.55;
          cursor: pointer;
          background: transparent;
          transition: opacity 180ms ease, border-color 180ms ease, transform 180ms ease;
        }
        .vgm-lb-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .vgm-lb-thumb.is-active { opacity: 1; border-color: #38bdf8; transform: scale(1.06); }
      `}</style>
    </div>
  );
}