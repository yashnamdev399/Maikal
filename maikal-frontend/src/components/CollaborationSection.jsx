import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';
import { api } from '../utils/api';

const DEFAULT_COLLABORATORS = [
  {
    id: '1',
    name_en: 'NARMADA SAMAGRA',
    name_hi: 'नर्मदा समग्र',
    logo_url: '/images/collaborations/narmada-samagra.png',
  },
  {
    id: '2',
    name_en: 'MADHYA PRADESH BIODIVERSITY BOARD',
    name_hi: 'मध्य प्रदेश राज्य जैव विविधता बोर्ड',
    logo_url: '/images/collaborations/mp-biodiversity.png',
  },
  {
    id: '3',
    name_en: 'AIGGPA',
    name_hi: 'एआईजीजीपीए (AIGGPA)',
    logo_url: '/images/collaborations/aiggpa.png',
  },
  {
    id: '4',
    name_en: 'MINISTRY OF ENVIRONMENT, FOREST & CLIMATE CHANGE',
    name_hi: 'पर्यावरण, वन एवं जलवायु परिवर्तन मंत्रालय',
    logo_url: '/images/collaborations/moefcc.png',
  },
];

export default function CollaborationSection() {
  const { lang, t } = useLang();
  const [items, setItems] = useState(DEFAULT_COLLABORATORS);
  const [idx, setIdx] = useState(0);

  const getSpv = () => {
    if (window.innerWidth <= 640) return 2;
    if (window.innerWidth <= 960) return 3;
    return 4;
  };
  const [slidesPerView, setSPV] = useState(getSpv());

  useEffect(() => {
    const onResize = () => setSPV(getSpv());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    let isMounted = true;
    api.get('/collaborations')
      .then(res => {
        if (isMounted && res.data && res.data.length > 0) {
          setItems(res.data);
        }
      })
      .catch(() => {
        // Fallback to default items on error
      });

    return () => { isMounted = false; };
  }, []);

  const maxIdx = Math.max(0, items.length - slidesPerView);

  useEffect(() => {
    if (idx > maxIdx) setIdx(maxIdx);
  }, [idx, maxIdx]);

  const move = (dir) => setIdx(i => {
    let next = i + dir;
    if (next > maxIdx) next = 0;
    if (next < 0) next = maxIdx;
    return next;
  });

  if (!items || items.length === 0) return null;

  const pct = (100 / slidesPerView) * idx;

  return (
    <section className="collab-section" id="collaborations">
      <div className="collab-container">
        <div className="collab-header">
          <h2 className="collab-title">{t('Institutional Linkages', 'सहयोगी संस्थाएँ')}</h2>
        </div>

        <div className="collab-carousel-wrap">
          <div className="collab-carousel-viewport">
            <div
              className="collab-carousel-track"
              style={{
                transform: `translateX(-${pct}%)`,
                justifyContent: items.length <= slidesPerView ? 'center' : 'flex-start',
              }}
            >
              {items.map(item => {
                const name = lang === 'hi' ? (item.name_hi || item.name_en) : (item.name_en || item.name_hi);
                const CardWrapper = item.website_url ? 'a' : 'div';
                const cardProps = item.website_url ? {
                  href: item.website_url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  title: name,
                } : {};

                return (
                  <div
                    key={item._id || item.id}
                    className="collab-slide"
                    style={{
                      width: `${100 / slidesPerView}%`,
                      flex: `0 0 ${100 / slidesPerView}%`,
                    }}
                  >
                    <CardWrapper className="collab-card" {...cardProps}>
                      <div className="collab-logo-box">
                        <img
                          src={item.logo_url}
                          alt={name}
                          className="collab-logo-img"
                          loading="lazy"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="collab-name">{name}</div>
                    </CardWrapper>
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
      </div>
    </section>
  );
}
