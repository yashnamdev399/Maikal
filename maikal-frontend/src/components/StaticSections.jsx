import { useLang } from '../context/LangContext';
import { useState, useEffect } from 'react';
import { toast } from './Toast';

/* ── Stats Counter Strip ── */
export function StatsStrip() {
  const { t } = useLang();
  return (
    <div></div>
    // <div className="stats-counter-strip">
    //   <div className="stats-counter-grid">
    //     <div className="stats-counter-item"><span className="stats-counter-num">20+</span><span className="stats-counter-lbl">{t('Products','उत्पाद')}</span></div>
    //     <div className="stats-counter-div"/>
    //     <div className="stats-counter-item"><span className="stats-counter-num">150+</span><span className="stats-counter-lbl">{t('Health-Conscious Buyers','स्वास्थ्य-जागरूक ग्राहक')}</span></div>
    //     <div className="stats-counter-div"/>
    //     <div className="stats-counter-item"><span className="stats-counter-num">2013</span><span className="stats-counter-lbl">{t('Established','स्थापित')}</span></div>
    //     <div className="stats-counter-div"/>
    //     <div className="stats-counter-item"><span className="stats-counter-num">100%</span><span className="stats-counter-lbl">{t('Natural Farming','प्राकृतिक खेती')}</span></div>
    //   </div>
    // </div>
  );
}

/* ── Features Strip ── */
export function FeaturesStrip() {
  const { t } = useLang();
  const cards = [
    { bg:'linear-gradient(135deg,#e8f5e0,#c8e6c9)', icon:'🌱', en:'Naturally Grown',  hi:'प्राकृतिक रूप से उगाया', den:'Adhering to non-chemical, natural methods',       dhi:'रसायन मुक्त, प्राकृतिक विधियों का पालन' },
    { bg:'linear-gradient(135deg,#fff9c4,#fff176)', icon:'👩‍🌾',en:'Self Help Groups', hi:'स्वयं सहायता समूह',      den:'Promoting the Empowerment of Women SHGs',         dhi:'महिला SHG के सशक्तिकरण को बढ़ावा देना' },
    { bg:'linear-gradient(135deg,#e0f2f1,#b2dfdb)', icon:'🏔️', en:'Healthy Narmada',  hi:'स्वस्थ नर्मदा',          den:'Awareness for a chemical-free catchment',         dhi:'रसायन मुक्त जलग्रहण क्षेत्र के लिए जागरूकता' },
    { bg:'linear-gradient(135deg,#fce4ec,#f8bbd0)', icon:'🚜', en:'Farm to Home',      hi:'खेत से घर तक',           den:'Direct delivery from farm to doorstep',           dhi:'खेत से दरवाजे तक सीधी डिलीवरी' },
  ];
  return (
    <div className="features-strip">
      <div className="features-grid">
        {cards.map(c => (
          <div key={c.en} className="feature-card">
            <div className="feature-icon-wrap" style={{ background: c.bg }}>{c.icon}</div>
            <h3>{t(c.en, c.hi)}</h3>
            <p>{t(c.den, c.dhi)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Trust Strip ── */
export function TrustStrip() {
  const { t } = useLang();
  const items = [
    { icon:'🌱', en:'100% Natural',          hi:'100% प्राकृतिक' },
    { icon:'💬', en:'WhatsApp Order',         hi:'व्हाट्सएप ऑर्डर' },
    { icon:'👩‍🌾',en:'Crafted by Women SHGs', hi:'महिला SHG द्वारा निर्मित' },
    { icon:'🚜', en:'Farm Direct',            hi:'खेत से सीधे' },
  ];
  return (<div></div>
    // <div className="trust-strip">
    //   <div className="trust-items">
    //     {items.map(i => (
    //       <div key={i.en} className="trust-item">
    //         <span className="ti">{i.icon}</span>
    //         <span>{t(i.en, i.hi)}</span>
    //       </div>
    //     ))}
    //   </div>
    // </div>
  );
}

/* ── Process Section ── */
const PROCESS_ICONS = {
  seeds: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22V10" />
      <path d="M12 14C12 10 8.5 7 3 7c0 5.5 3 9 9 9" />
      <path d="M12 11C12 7 15.5 4 21 4c0 5.5-3 9-9 9" />
    </svg>
  ),
  farming: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 22h20" />
      <path d="M7 22V8a5 5 0 0 1 10 0v14" />
      <path d="M12 2v4" />
      <path d="M7 13h10" />
    </svg>
  ),
  handmade: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 11V6a2 2 0 0 0-4 0v5" />
      <path d="M14 10V4a2 2 0 0 0-4 0v6" />
      <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
      <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.3L3.3 16.9a2 2 0 0 1 2.8-2.8L8 16" />
    </svg>
  ),
  packaging: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="m7.5 4.27 9 5.15" />
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  ),
  home: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
};

export function ProcessSection() {
  const { t } = useLang();
  const steps = [
    { key:'seeds',     en:'Heirloom Seeds',      hi:'पारंपरिक बीज',           den:'Traditional seed varieties, no GMO, no hybrids — saved from season to season.',  dhi:'पारंपरिक बीज किस्में, कोई GMO नहीं — मौसम दर मौसम संरक्षित।' },
    { key:'farming',   en:'Natural Farming',     hi:'प्राकृतिक खेती',         den:'Grown by Narmada basin farmers using biological inputs, traditional wisdom & chemical free practices.', dhi:'नर्मदा जल-ग्रहण क्षेत्र के किसानों द्वारा पारंपरिक ज्ञान, जैविक एवं रसायन-मुक्त कृषि पद्धतियों के माध्यम से संवर्धित।' },
    { key:'handmade',  en:'Handmade Processing', hi:'हस्तनिर्मित प्रसंस्करण', den:'Stone-ground, sun-dried, winnowed — traditional methods that protect flavour & authenticity.',  dhi:'पत्थर पर पिसा, धूप में सुखाया — पारंपरिक तरीके जो स्वाद की रक्षा करते हैं।' },
    { key:'packaging', en:'Careful Packaging',   hi:'सावधानीपूर्ण पैकेजिंग',  den:'Hygienic, minimal, honest. No fancy wrapping — just what protects the product.',dhi:'स्वच्छ, न्यूनतम, ईमानदार। कोई फैंसी रैपिंग नहीं।' },
    { key:'home',      en:'To Your Home',        hi:'आपके घर तक',             den:'Direct delivery. No middlemen. Every rupee reaches the farmer/SHG who grew it.',      dhi:'सीधी डिलीवरी। कोई बिचौलिया नहीं।' },
  ];
  return (
    <section className="process-section">
      <div className="process-header">
        <h2>{t('From Farm to Your Kitchen','बीज से आपकी रसोई तक')}</h2>
        <div className="process-divider"/>
      </div>
      <div className="process-steps">
        {steps.map((s, i) => (
          <div key={s.en} className="process-step">
            <div className="process-icon">{PROCESS_ICONS[s.key]}</div>
            {i < steps.length - 1 && <div className="process-connector"/>}
            <h3>{t(s.en, s.hi)}</h3>
            <p>{t(s.den, s.dhi)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Promo Banner ── */
export function PromoBanner() {
  const { t } = useLang();
  const copy = () => {
    navigator.clipboard.writeText('MAIKAL20')
      .then(() => toast('Code MAIKAL20 copied!', 'success'))
      .catch(() => toast('Code: MAIKAL20', 'success'));
  };
  return (
    <div></div>
    // <section className="promo-section">
    //   <div className="promo-tag">{t('LIMITED TIME OFFER','सीमित समय का ऑफर')}</div>
    //   <h2>{t('Narmada Harvest Sale — Up to 20% Off','नर्मदा हार्वेस्ट सेल — 20% तक छूट')}</h2>
    //   <p>{t('Fresh stocks, best prices. Order on WhatsApp and mention the code!','ताजा स्टॉक, बेहतरीन कीमतें। व्हाट्सएप पर ऑर्डर करें और कोड बताएं!')}</p>
    //   <div className="promo-code-box">
    //     <span className="code-icon">🌾</span>
    //     <span className="code-text">MAIKAL20</span>
    //     <button className="copy-btn" onClick={copy}>Copy code</button>
    //   </div>
    //   <br/>
    //   <a href="https://wa.me/919926036075?text=Hello! I want to order with code MAIKAL20"
    //      target="_blank" rel="noreferrer" className="promo-shop-btn">
    //     {t('🛒 Order Now on WhatsApp','🛒 व्हाट्सएप पर ऑर्डर करें')}
    //   </a>
    // </section>
  );
}

/* ── Testimonials — DYNAMIC from API ── */
const STATIC_TESTIMONIALS = [
  { id:'s1', quote_en:'The turmeric and mustard from Maikal are absolutely pure. You can taste the difference — no bitterness, just natural flavour. My whole family loves it!', quote_hi:'मैकल की हल्दी और राई बिल्कुल शुद्ध हैं। फर्क साफ महसूस होता है — कोई कड़वाहट नहीं, बस प्राकृतिक स्वाद।', name:'Sunita Verma', meta_en:'Bhopal • Customer since 2023', meta_hi:'भोपाल • 2023 से ग्राहक', avatar:'👩', rating:5 },
  { id:'s2', quote_en:"Ordered the desi chana and besan together. Delivery was quick and the packaging was thoughtful. The besan makes the softest rotis I've ever had!", quote_hi:'देसी चना और बेसन एक साथ मंगाया। डिलीवरी जल्दी हुई और पैकेजिंग बहुत अच्छी थी।', name:'Rajesh Patel', meta_en:'Indore • Customer since 2022', meta_hi:'इंदौर • 2022 से ग्राहक', avatar:'👨', rating:5 },
  { id:'s3', quote_en:"As a farmer from Narmada valley, I'm proud to be part of this initiative. Maikal supports us fairly and helps us reach customers who truly value natural produce.", quote_hi:'नर्मदा घाटी के किसान के रूप में, मुझे इस पहल का हिस्सा होने पर गर्व है।', name:'Ramesh Yadav', meta_en:'Hoshangabad • Farmer Partner', meta_hi:'होशंगाबाद • किसान साझेदार', avatar:'👨‍🌾', rating:5 },
];

export function Testimonials() {
  const { lang, t } = useLang();
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx]         = useState(0);

  const getSpv = () => (window.innerWidth <= 768 ? 1 : 3);
  const [slidesPerView, setSPV] = useState(getSpv());

  useEffect(() => {
    const onResize = () => setSPV(getSpv());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    fetch('/api/testimonials')
      .then(r => r.json())
      .then(d => setItems(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = items.length ? items : STATIC_TESTIMONIALS;
  const maxIdx = Math.max(0, cards.length - slidesPerView);

  const move = (dir) => setIdx(i => {
    let next = i + dir;
    if (next > maxIdx) next = 0;
    if (next < 0) next = maxIdx;
    return next;
  });

  const pct = (100 / slidesPerView) * idx;

  return (
    <section className="testimonials-section">
      <div className="section-header">
        <span className="section-tag">{t('Customer Love','आत्मीय अनुभव')}</span>
        <h2>{t('What Families Say','परिवारों का विश्वास')}</h2>
        <p>{t('Real stories from households who switched to natural, farm-fresh products.','प्राकृतिक कृषि उत्पादों का उपयोग करने वाले परिवारों के अनुभव एवं विचार')}</p>
        <div className="section-divider"/>
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner"/></div>
      ) : (
        <div className="farm-carousel-wrap">
          <div className="farm-carousel" style={{ transform: `translateX(-${pct}%)` }}>
            {cards.map(c => {
              const quote = lang === 'hi' ? (c.quote_hi || c.quote_en) : c.quote_en;
              const meta  = lang === 'hi' ? (c.meta_hi  || c.meta_en  || '') : (c.meta_en || '');
              const stars = '★'.repeat(Math.min(5, Math.max(1, c.rating || 5)));
              return (
                <div key={c._id || c.id} className="carousel-slide" style={{ width: `${100 / slidesPerView}%`, flex: `0 0 ${100 / slidesPerView}%`, padding: '0 10px' }}>
                  <div className="testimonial-card" style={{ height: '100%' }}>
                    <p className="testimonial-text">{quote}</p>
                    <div className="testimonial-author">
                      <div className="testimonial-avatar">{c.avatar || '👤'}</div>
                      <div>
                        <div className="testimonial-name">{c.name}</div>
                        <div className="testimonial-meta">{meta}</div>
                        <div className="testimonial-stars">{stars}</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {maxIdx > 0 && (
            <>
              <button className="carousel-btn carousel-prev" onClick={() => move(-1)}>&#8249;</button>
              <button className="carousel-btn carousel-next" onClick={() => move(1)}>&#8250;</button>
              <div className="carousel-dots">
                {Array.from({ length: maxIdx + 1 }).map((_, i) => (
                  <button key={i} className={`carousel-dot${i === idx ? ' active' : ''}`} onClick={() => setIdx(i)} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

/* ── Trust Badges ── */
export function TrustBadges() {
  const { t } = useLang();
  const badges = [
    { icon:'✓',   main:'FSSAI Certified',   mhi:'FSSAI प्रमाणित',   sub:'Food safety',      shi:'खाद्य सुरक्षा',    text:false },
    { icon:'🌱',  main:'Natural Farming',   mhi:'प्राकृतिक खेती',  sub:'Zero chemicals',   shi:'शून्य रसायन',      text:false },
    { icon:'SHG', main:'Women SHG',         mhi:'महिला SHG',        sub:'150+ members',     shi:'150+ सदस्य',       text:true  },
    { icon:'§8',  main:'Section 8 Company', mhi:'धारा 8 कंपनी',     sub:'Registered 2013',  shi:'2013 में पंजीकृत', text:true  },
    { icon:'MP',  main:'MSME Registered',   mhi:'MSME पंजीकृत',     sub:'Madhya Pradesh',   shi:'मध्य प्रदेश',      text:true  },
  ];
  return (
    <div></div>
    // <section className="trust-badges-section">
    //   <p className="trust-badges-title">{t('Trusted, registered, and proudly accountable','विश्वसनीय, पंजीकृत और गर्व से जवाबदेह')}</p>
    //   <div className="trust-badges-grid">
    //     {badges.map(b => (
    //       <div key={b.main} className="trust-badge-item">
    //         <span className={`trust-badge-icon${b.text ? ' trust-badge-text-icon' : ''}`}>{b.icon}</span>
    //         <span className="trust-badge-main">{t(b.main, b.mhi)}</span>
    //         <span className="trust-badge-sub">{t(b.sub, b.shi)}</span>
    //       </div>
    //     ))}
    //   </div>
    // </section>
  );
}

/* ── About Section ── */
export function AboutSection() {
  const { t } = useLang();
  return (
    <section className="about-section" id="about">
      <div className="about-grid">
        <div className="about-img-col">
          <div className="about-img-main">
            <img src="/images/about-main.jpg" alt="Maikal Natural Foundation"/>
          </div>
          <div className="about-img-small">
            <img src="/images/about-secondary.jpg" alt="Narmada Valley Farming"/>
          </div>
          <div className="about-badge-float">
            <span className="ab-num">12+</span>
            <span className="ab-lbl">{t('Years of trust','वर्षों का विश्वास')}</span>
          </div>
        </div>
        <div className="about-content">
          <span className="section-tag">{t('About Us','हमारे बारे में')}</span>
          <h2>{t('Maikal Natural Foundation','मैकल नैचुरल फाउंडेशन')}</h2>
        
          <p>{t(
            'Maikal Natural Foundation (MNF) is a not-for-profit organisation incorporated in 2013 under Section 8 of the Companies Act, working towards environmental conservation, ecological restoration, climate resilient agriculture and sustainable rural development, with a special focus on the Narmada River Basin in Madhya Pradesh.',
            'मैकल नैचुरल फाउंडेशन (MNF) वर्ष 2013 में कंपनी अधिनियम की धारा 8 के अंतर्गत पंजीकृत एक गैर-लाभकारी संस्था है, जो मध्य प्रदेश में नर्मदा नदी बेसिन पर विशेष ध्यान केंद्रित करते हुए पर्यावरण संरक्षण, पारिस्थितिक पुनर्स्थापन, जलवायु अनुकूल कृषि और सतत ग्रामीण विकास की दिशा में कार्यरत है।'
          )}</p>
          <p>{t(
            'Our mission is to encourage a transition towards natural, chemical free, climate resilient and regenerative agriculture while protecting the ecological resources that sustain rural livelihoods and future generations.',
            'हमारा मिशन उन पारिस्थितिक संसाधनों की रक्षा करते हुए जो ग्रामीण आजीविका और भावी पीढ़ियों का आधार हैं, प्राकृतिक, रसायन-मुक्त, जलवायु अनुकूल और पुनर्योजी कृषि की ओर बदलाव को प्रोत्साहित करना है।'
          )}</p>
          <div className="about-stats-row cin-box">
            {[['2013',t('Established','स्थापित')],['100+',t('Women Empowered','महिलाएं सशक्त')],['20+',t('Natural Products','प्राकृतिक उत्पाद')],['Bhopal',t('Madhya Pradesh','मध्य प्रदेश')]].map(([n,l])=>(
              <div key={l} className="astat"><span className="anum">{n}</span><span className="albl">{l}</span></div>
            ))}
          </div>
          {/* <div className="cin-box" style={{ marginTop: '20px', padding: '16px 20px', background: 'rgba(10,122,110,0.06)', borderRadius: '12px', border: '1px solid rgba(10,122,110,0.15)', fontSize: '0.88rem' }}>
            <p style={{ margin: '0 0 6px 0', color: 'var(--text)' }}><strong>CIN:</strong> U01400MP2013NPL031718</p>
            <p style={{ margin: '0 0 6px 0', color: 'var(--text)' }}><strong>{t('Registered:','पंजीकृत:')}</strong> {t('Khasra No. 330, Kolu Khedi, Khajuri Sadak, Bhopal, MP 462030','खसरा नं. 330, कोलू खेड़ी, खजूरी सड़क, भोपाल, म.प्र. 462030')}</p>
            <p style={{ margin: 0, color: 'var(--teal)', fontWeight: 600 }}><strong>{t('Directors:','निदेशक:')}</strong> Rashmi Sapre, Arpita Kartik Sapre</p>
          </div> */}
        </div>
      </div>
    </section>
  );
}
