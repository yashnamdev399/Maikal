import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';

const UPI_ID = '84815301@ubin';
const UPI_LINK = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent('Maikal Natural')}&cu=INR`;

export default function BePartOfChange() {
  const { t } = useLang();
  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!qrOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setQrOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [qrOpen]);

  const scrollToContact = (e) => {
    e.preventDefault();
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.hash = 'contact';
    }
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
    } catch {
      const input = document.createElement('input');
      input.value = UPI_ID;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <>
      <section className="change-strip" id="support">
        <div className="change-strip-inner">
          <h2 className="change-strip-title">
            {t('Be a Part of the Change', 'सतत भविष्य के निर्माण में सहभागी बनें')}
          </h2>

          <p className="change-strip-lead">
            {t(
              'Your contribution can help nurture sustainable farms, smart villages, stronger rural livelihoods and a healthier Narmada ecosystem.',
              'पर्यावरण संरक्षण, सतत कृषि एवं ग्रामीण विकास की दिशा में हमारे प्रयासों को अपना सहयोग प्रदान करें'
            )}
          </p>

          <div className="change-strip-tagline">
            <button
              type="button"
              className="change-modern-btn change-modern-primary"
              onClick={() => setQrOpen(true)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4z" />
              </svg>
              <span>{t('Support Our Initiatives', 'सहयोग करें')}</span>
            </button>
            <a
              href="#contact"
              className="change-modern-btn change-modern-outline"
              onClick={scrollToContact}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="m11 17 2 2a1 1 0 1 0 3-3" />
                <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
                <path d="m21 3 1 11h-2" />
                <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
                <path d="M3 4h8" />
              </svg>
              <span>{t('Partner With Us', 'हमसे जुड़ें')}</span>
            </a>
          </div>

          <p className="change-strip-lead">
            {t(
              "Donations, individual and institutional partnerships are welcome for supporting MNF's charitable and environmental initiatives.",
              'अपनी पर्यावरणीय एवं जनकल्याणकारी पहलों हेतु व्यक्तिगत एवं संस्थागत सहयोग, दान तथा साझेदारी का स्वागत करता है'
            )}
          </p>
        </div>
      </section>

      {qrOpen && (
        <div
          className="qr-modal-overlay"
          onClick={() => setQrOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Support Our Initiatives QR Code"
        >
          <div className="qr-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="qr-modal-header">
              <div>
                <h3 className="qr-modal-title">
                  {t('Support Our Initiatives', 'हमारी पहलों का समर्थन करें')}
                </h3>
                <p className="qr-modal-subtitle">
                  {t('Maikal Natural Foundation • Scan & Pay via UPI', 'मैकल नैचुरल फाउंडेशन • UPI से स्कैन करें')}
                </p>
              </div>
              <button
                type="button"
                className="qr-modal-close"
                onClick={() => setQrOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="qr-modal-body">
              <div className="qr-frame">
                <img
                  src="/images/donate-qr.jpg"
                  alt="Maikal Natural Foundation UPI QR Code"
                  className="qr-image"
                />
              </div>

              <div className="qr-upi-row">
                <div className="qr-upi-info">
                  <span className="qr-upi-label">UPI ID</span>
                  <strong className="qr-upi-value">{UPI_ID}</strong>
                </div>
                <button
                  type="button"
                  className={`qr-copy-btn${copied ? ' copied' : ''}`}
                  onClick={handleCopyUpi}
                >
                  {copied ? t('Copied!', 'कॉपी हो गया!') : t('Copy', 'कॉपी करें')}
                </button>
              </div>

              <a href={UPI_LINK} className="qr-upi-app-btn">
                {t('Open in UPI App', 'UPI ऐप में खोलें')}
              </a>

              <p className="qr-thank-note">
                {t(
                  'Thank you for supporting sustainable farming, rural livelihoods, and a healthier Narmada ecosystem.',
                  'टिकाऊ खेती, ग्रामीण आजीविका और स्वस्थ नर्मदा पारिस्थितिकी तंत्र के समर्थन हेतु आपका धन्यवाद।'
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
