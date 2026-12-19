import { useState, useEffect, useRef } from 'react';
import { useLang } from '../context/LangContext';
import { api } from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function ImageOnlyViewer({ images, startIndex = 0, onClose }) {
  const [current, setCurrent] = useState(startIndex);
  const touchStartX = useRef(null);

  // Lock background page scroll while viewer is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (images.length > 1 && e.key === 'ArrowRight') {
        setCurrent(c => (c + 1) % images.length);
      }
      if (images.length > 1 && e.key === 'ArrowLeft') {
        setCurrent(c => (c - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [images.length, onClose]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || images.length <= 1) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) setCurrent(c => (c + 1) % images.length);
      else setCurrent(c => (c - 1 + images.length) % images.length);
    }
    touchStartX.current = null;
  };

  if (!images || images.length === 0) return null;

  return (
    <div
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0, 0, 0, 0.94)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        aria-label="Close"
        style={{
          position: 'fixed',
          top: 18,
          right: 22,
          width: 42,
          height: 42,
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.16)',
          border: 'none',
          color: '#fff',
          fontSize: '1.8rem',
          lineHeight: 1,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10001,
        }}
      >
        ×
      </button>

      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setCurrent(c => (c - 1 + images.length) % images.length);
          }}
          aria-label="Previous image"
          style={{
            position: 'fixed',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            color: '#fff',
            fontSize: '3.2rem',
            lineHeight: 1,
            cursor: 'pointer',
            zIndex: 10001,
            padding: 10,
          }}
        >
          &#8249;
        </button>
      )}

      <img
        src={images[current]}
        alt=""
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '90vw',
          maxHeight: '88vh',
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          borderRadius: 6,
          display: 'block',
          userSelect: 'none',
        }}
      />

      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setCurrent(c => (c + 1) % images.length);
          }}
          aria-label="Next image"
          style={{
            position: 'fixed',
            right: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            color: '#fff',
            fontSize: '3.2rem',
            lineHeight: 1,
            cursor: 'pointer',
            zIndex: 10001,
            padding: 10,
          }}
        >
          &#8250;
        </button>
      )}

      {images.length > 1 && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            color: 'rgba(255, 255, 255, 0.88)',
            fontSize: '0.9rem',
            fontWeight: 600,
            zIndex: 10001,
            pointerEvents: 'none',
          }}
        >
          {current + 1} / {images.length}
        </div>
      )}
    </div>
  );
}

function ActivityCard({ act, lang, t, onOpenImages }) {
  const title   = lang === 'hi' ? (act.title_hi || act.title_en || '') : (act.title_en || act.title_hi || '');
  const content = lang === 'hi' ? (act.content_hi || act.content_en || '') : (act.content_en || act.content_hi || '');
  const images  = Array.isArray(act.images) ? act.images : [];
  const hasMore = content.trim().length > 120;

  const [imgIdx, setImgIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="activity-card activity-card-fixed" style={{ cursor: 'default' }}>
      <div className="activity-img-wrap activity-img-fixed">
        {images.length > 0 ? (
          <>
            <img
              src={images[imgIdx]}
              alt={title}
              onClick={() => onOpenImages(images, imgIdx)}
              style={{ cursor: 'pointer' }}
              loading="lazy"
            />
            {images.length > 1 && (
              <div className="activity-img-nav">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgIdx(i => (i - 1 + images.length) % images.length);
                  }}
                >
                  &#8249;
                </button>
                <span>{imgIdx + 1} / {images.length}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgIdx(i => (i + 1) % images.length);
                  }}
                >
                  &#8250;
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="post-placeholder-img">🌿</div>
        )}
      </div>
      <div className="activity-body activity-body-fixed">
        {title && (
          <h3 className={`activity-title${expanded ? '' : ' activity-title-clamped'}`}>
            {title}
          </h3>
        )}
        {content && (
          <p
            className={`activity-content${expanded ? '' : ' activity-content-clamped'}`}
            style={expanded ? { whiteSpace: 'pre-line' } : undefined}
          >
            {content}
          </p>
        )}
        {hasMore && (
          <button
            type="button"
            className="activity-read-more"
            onClick={() => setExpanded(v => !v)}
          >
            {expanded ? t('Show less ↑', 'कम देखें ↑') : t('Read more →', 'और पढ़ें →')}
          </button>
        )}
        <div className="activity-date" style={{ marginTop: 'auto', paddingTop: 8 }}>
          📅 {new Date(act.createdAt || act.created_at || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>
    </div>
  );
}

export default function ActivitiesPage() {
  const { lang, t } = useLang();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewer, setViewer] = useState(null); // { images, startIndex }

  useEffect(() => {
    window.scrollTo(0, 0);
    api.get('/activities')
      .then(d => setActivities(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <div style={{ paddingTop: 66 }}>
        {/* Page Hero */}
        <div className="page-hero">
          <div className="page-hero-content">
            <span className="section-tag">{t('Our Activities', 'हमारी गतिविधियां')}</span>
            <h1>{t('Our Initiatives in Action', 'हमारी पहल एवं गतिविधियाँ')}</h1>
            <p>{t(
              'Showcasing our efforts towards ecological restoration, sustainable agriculture, and community-based development',
              'पर्यावरण संरक्षण, पारिस्थितिक पुनर्स्थापन, जलवायु अनुकूल कृषि एवं सतत ग्रामीण विकास की दिशा में किए जा रहे प्रयास'
            )}</p>
          </div>
        </div>

        {/* Activities Grid */}
        <section className="activities-section">
          {loading && <div className="spinner-wrap"><div className="spinner" /></div>}
          {!loading && activities.length === 0 && (
            <div className="empty-state">
              <div className="icon">🌿</div>
              <p>{t('No activities posted yet. Check back soon!', 'अभी कोई गतिविधि नहीं। जल्द वापस आएं!')}</p>
            </div>
          )}
          {!loading && activities.length > 0 && (
            <div className="activities-grid" style={{ alignItems: 'start' }}>
              {activities.map(act => (
                <ActivityCard
                  key={act._id || act.id}
                  act={act}
                  lang={lang}
                  t={t}
                  onOpenImages={(images, startIndex) => setViewer({ images, startIndex })}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {viewer && (
        <ImageOnlyViewer
          images={viewer.images}
          startIndex={viewer.startIndex}
          onClose={() => setViewer(null)}
        />
      )}

      <Footer />
    </>
  );
}
