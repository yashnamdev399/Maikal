import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../context/LangContext';
import { api } from '../utils/api';
import ImageOnlyViewer from './ImageOnlyViewer';

export default function StoriesSection() {
  const { lang, t } = useLang();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [viewer, setViewer] = useState(null); // { images, startIndex }

  const getSpv = () => (window.innerWidth <= 768 ? 1 : 3);
  const [slidesPerView, setSPV] = useState(getSpv());

  useEffect(() => {
    const onResize = () => setSPV(getSpv());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    api.get('/activities')
      .then(res => setActivities(res.data || []))
      .catch(() => setActivities([]))
      .finally(() => setLoading(false));
  }, []);

  const maxIdx = Math.max(0, activities.length - slidesPerView);

  useEffect(() => {
    if (idx > maxIdx) setIdx(maxIdx);
  }, [idx, maxIdx]);

  const move = (dir) => setIdx(i => {
    let next = i + dir;
    if (next > maxIdx) next = 0;
    if (next < 0) next = maxIdx;
    return next;
  });

  const pct = (100 / slidesPerView) * idx;

  return (
    <section className="story-section" id="stories">
      <div className="section-header">
        <span className="section-tag">{t('Our Activities', 'हमारी गतिविधियां')}</span>
        <h2>{t('Our Initiatives in Action', 'हमारी पहल एवं गतिविधियाँ')}</h2>
        <p>{t('Showcasing our efforts towards ecological restoration, sustainable agriculture, and community-based development.', 'पर्यावरण संरक्षण, पारिस्थितिक पुनर्स्थापन, जलवायु अनुकूल कृषि एवं सतत ग्रामीण विकास की दिशा में किए जा रहे प्रयास')}</p>
        <div className="section-divider" />
      </div>

      {loading && <div className="spinner-wrap"><div className="spinner" /></div>}

      {!loading && activities.length === 0 && (
        <div className="empty-state">
          <div className="icon">🌿</div>
          <p>{t('No activities posted yet. Check back soon!', 'अभी कोई गतिविधि नहीं। जल्द वापस आएं!')}</p>
        </div>
      )}

      {!loading && activities.length > 0 && (
        <div className="activities-carousel-wrap">
          <div className="activities-carousel-viewport">
            <div
              className="activities-carousel-track"
              style={{
                transform: `translateX(-${pct}%)`,
                justifyContent: activities.length <= slidesPerView ? 'center' : 'flex-start',
              }}
            >
              {activities.map(act => {
                const title = lang === 'hi'
                  ? (act.title_hi || act.title_en || '')
                  : (act.title_en || act.title_hi || '');
                const content = lang === 'hi'
                  ? (act.content_hi || act.content_en || '')
                  : (act.content_en || act.content_hi || '');
                const images = Array.isArray(act.images) ? act.images : [];
                const coverImg = images[0] || '';
                const hasMore = content.trim().length > 110;
                const dateStr = new Date(act.createdAt || act.created_at || Date.now())
                  .toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

                return (
                  <div
                    key={act._id || act.id}
                    className="activities-slide"
                    style={{
                      width: `${100 / slidesPerView}%`,
                      flex: `0 0 ${100 / slidesPerView}%`,
                    }}
                  >
                    <div
                      className="activity-card activity-card-fixed"
                      style={{ cursor: 'default' }}
                    >
                      <div className="activity-img-wrap activity-img-fixed">
                        {coverImg ? (
                          <img
                            src={coverImg}
                            alt={title}
                            loading="lazy"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setViewer({ images, startIndex: 0 })}
                          />
                        ) : (
                          <div className="post-placeholder-img">🌿</div>
                        )}
                      </div>
                      <div className="activity-body activity-body-fixed">
                        {title && <h3 className="activity-title activity-title-clamped">{title}</h3>}
                        {content && (
                          <p className="activity-content activity-content-clamped">{content}</p>
                        )}
                        {hasMore && (
                          <Link
                            to="/activities"
                            className="activity-read-more"
                            style={{ textDecoration: 'none' }}
                          >
                            {t('Read more →', 'और पढ़ें →')}
                          </Link>
                        )}
                        <div className="activity-date" style={{ marginTop: 'auto', paddingTop: 8 }}>
                          📅 {dateStr}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {maxIdx > 0 && (
            <>
              <button
                type="button"
                className="carousel-btn carousel-prev collab-nav-btn"
                onClick={() => move(-1)}
                aria-label="Previous"
              >
                &#8249;
              </button>
              <button
                type="button"
                className="carousel-btn carousel-next collab-nav-btn"
                onClick={() => move(1)}
                aria-label="Next"
              >
                &#8250;
              </button>
              <div className="collab-dots">
                {Array.from({ length: maxIdx + 1 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`carousel-dot${i === idx ? ' active' : ''}`}
                    onClick={() => setIdx(i)}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {viewer && (
        <ImageOnlyViewer
          images={viewer.images}
          startIndex={viewer.startIndex}
          onClose={() => setViewer(null)}
        />
      )}
    </section>
  );
}
