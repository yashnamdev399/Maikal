import { useState, useEffect, useRef } from 'react';
import { useLang } from '../context/LangContext';
import { api } from '../utils/api';
import PostModal from './PostModal';

export default function FarmCarousel() {
  const { lang, t } = useLang();
  const [idx, setIdx] = useState(0);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  const [lightboxIndex, setLightboxIndex] = useState(null);

  const spv = () => window.innerWidth <= 768 ? 1 : 3;
  const [slidesPerView, setSPV] = useState(spv());

  useEffect(() => {
    const onResize = () => setSPV(spv());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    api.get('/gallery')
      .then((galRes) => {
        const gallery = galRes.data || [];

        // Dynamic gallery slides only (Photo Gallery stays separate from Activities)
        const galSlides = gallery
          .filter(g => g.image_url)
          .map(g => ({
            ...g,
            img: g.image_url,
            icon: '📸',
            en: g.caption_en || 'Gallery',
            hi: g.caption_hi || 'गैलरी',
            content_en: g.caption_en,
            content_hi: g.caption_hi,
          }));

        setSlides(galSlides);
      })
      .catch(() => {
        setSlides([]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (slides.length <= slidesPerView) return;
    timerRef.current = setInterval(() => move(1), 3800);
    return () => clearInterval(timerRef.current);
  }, [slidesPerView, slides]);

  const maxIdx = Math.max(0, slides.length - slidesPerView);

  useEffect(() => {
    if (idx > maxIdx) {
      setIdx(0);
    }
  }, [maxIdx, idx]);

  const move = (dir) => setIdx(i => {
    let next = i + dir;
    if (next > maxIdx) next = 0;
    if (next < 0) next = maxIdx;
    return next;
  });

  const pct = (100 / slidesPerView) * idx;

  // Only render dynamically when images exist; no default fallback images
  if (!loading && slides.length === 0) {
    return null;
  }

  return (
    <section className="farm-section" id="farm">
      <div className="section-header">
        <span className="section-tag">{t('Photo Gallery', 'झलकियाँ')}</span>
        <h2>{t("Glimpses of Our Initiative", 'प्रमुख झलकियाँ')}</h2>
        <p>{t('Capturing Our Collective Efforts Towards Environmental Conservation and Sustainable Development', 'पर्यावरण संरक्षण एवं सतत विकास की दिशा में हमारे सामूहिक प्रयासों की झलकियाँ')}</p>
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <div className="farm-gallery-wrap">
          <div className="farm-gallery-viewport">
            <div className="farm-carousel" style={{ transform: `translateX(-${pct}%)`, justifyContent: slides.length < slidesPerView ? 'center' : 'flex-start' }}>
              {slides.map((s, i) => (
                <div key={i} className="farm-gallery-slide" style={{ width: `${100 / slidesPerView}%`, flex: `0 0 ${100 / slidesPerView}%` }}>
                  <div className="farm-gallery-card" onClick={() => setLightboxIndex(i)}>
                    <img src={s.img} alt={lang === 'hi' ? s.hi : s.en} loading="lazy" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          {maxIdx > 0 && (
            <>
              <button type="button" className="carousel-btn carousel-prev farm-gallery-nav-btn" onClick={() => move(-1)} aria-label="Previous">&#8249;</button>
              <button type="button" className="carousel-btn carousel-next farm-gallery-nav-btn" onClick={() => move(1)} aria-label="Next">&#8250;</button>
              <div className="farm-gallery-dots">
                {Array.from({ length: maxIdx + 1 }).map((_, i) => (
                  <button type="button" key={i} className={`carousel-dot${i === idx ? ' active' : ''}`} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
      
      {lightboxIndex !== null && (
        <PostModal 
          p={slides[lightboxIndex]} 
          lang={lang} 
          onClose={() => setLightboxIndex(null)} 
        />
      )}
    </section>
  );
}
