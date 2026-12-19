import { useLang } from '../context/LangContext';

const ICONS = {
  agriculture: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22V10" />
      <path d="M12 14C12 10 8.5 7 3 7c0 5.5 3 9 9 9" />
      <path d="M12 11C12 7 15.5 4 21 4c0 5.5-3 9-9 9" />
    </svg>
  ),
  biodiversity: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22v-6" />
      <path d="M17 14a5 5 0 0 0-1-9.9 6 6 0 0 0-8 0A5 5 0 0 0 7 14a4 4 0 0 0 5 2 4 4 0 0 0 5-2Z" />
      <path d="M8 22h8" />
    </svg>
  ),
  livelihoods: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  awareness: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  market: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  ),
  research: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3h6" />
      <path d="M10 3v6l-5 8.5A2 2 0 0 0 6.7 20.5h10.6a2 2 0 0 0 1.7-3L14 9V3" />
      <path d="M7.5 15h9" />
    </svg>
  ),
};

const FOCUS_AREAS = [
  {
    key: 'agriculture',
    title_en: 'Natural & Sustainable Agriculture',
    title_hi: 'प्राकृतिक एवं सतत कृषि',
    desc_en: 'Promoting natural and regenerative farming to improve soil health and reduce chemical dependence.',
    desc_hi: 'मिट्टी के स्वास्थ्य में सुधार और रसायनों पर निर्भरता कम करने हेतु प्राकृतिक एवं पुनर्योजी खेती को बढ़ावा देना।',
  },
  {
    key: 'biodiversity',
    title_en: 'Biodiversity & Natural Resource Conservation',
    title_hi: 'जैव विविधता एवं प्राकृतिक संसाधन संरक्षण',
    desc_en: 'Conserving biodiversity and restoring ecosystems through indigenous seed preservation, soil and water conservation, and tree plantation.',
    desc_hi: 'देशी बीज संरक्षण, मृदा एवं जल संरक्षण तथा वृक्षारोपण के माध्यम से जैव विविधता का संरक्षण और पारिस्थितिकी तंत्र का पुनर्स्थापन।',
  },
  {
    key: 'livelihoods',
    title_en: 'Sustainable Rural Livelihoods',
    title_hi: 'सतत ग्रामीण आजीविका',
    desc_en: 'Strengthening rural livelihoods through entrepreneurship, skill development and empowering women & youth.',
    desc_hi: 'उद्यमिता, कौशल विकास और महिलाओं व युवाओं के सशक्तिकरण के माध्यम से ग्रामीण आजीविका को सुदृढ़ बनाना।',
  },
  {
    key: 'awareness',
    title_en: 'Awareness & Capacity Building',
    title_hi: 'जागरूकता एवं क्षमता निर्माण',
    desc_en: 'Building community awareness through training and stakeholder engagement.',
    desc_hi: 'प्रशिक्षण और हितधारकों की भागीदारी के माध्यम से सामुदायिक जागरूकता का निर्माण।',
  },
  {
    key: 'market',
    title_en: 'Market Linkages',
    title_hi: 'बाजार संपर्क',
    desc_en: 'Connecting farmers with markets for natural and chemical-free products.',
    desc_hi: 'किसानों को प्राकृतिक और रसायन-मुक्त उत्पादों के बाजार से जोड़ना।',
  },
  {
    key: 'research',
    title_en: 'Research & Development',
    title_hi: 'अनुसंधान एवं विकास',
    desc_en: 'Encouraging field-based research and sustainable agricultural innovations.',
    desc_hi: 'क्षेत्र-आधारित अनुसंधान और सतत कृषि नवाचारों को प्रोत्साहित करना।',
  },
];

export default function FocusAreasSection() {
  const { lang, t } = useLang();

  return (
    <section className="focus-section" id="focus-areas">
      <div className="focus-container">
        <div className="focus-header">
          <span className="focus-tag">{t('Focus Areas', 'प्रमुख कार्यक्षेत्र')}</span>
          <h2 className="focus-heading">{t('Focus Areas', 'कार्यक्षेत्र')}</h2>
          <p className="focus-subtitle">{t(
            'Integrated efforts towards ecological restoration and sustainable rural prosperity in the Narmada Basin',
            ' नर्मदा जलग्रहण क्षेत्र में पारिस्थितिक पुनर्स्थापन एवं सतत ग्रामीण समृद्धि की दिशा में समन्वित प्रयास'
          )}</p>
          <div className="focus-divider" />
        </div>

        <div className="focus-grid">
          {FOCUS_AREAS.map((item) => (
            <div key={item.key} className="focus-card">
              <div className="focus-icon-box">
                {ICONS[item.key]}
              </div>
              <h3 className="focus-card-title">
                {lang === 'hi' ? item.title_hi : item.title_en}
              </h3>
              <p className="focus-card-desc">
                {lang === 'hi' ? item.desc_hi : item.desc_en}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
