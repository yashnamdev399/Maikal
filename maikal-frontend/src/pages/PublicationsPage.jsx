import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';
import { api } from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function formatSize(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function PdfViewerModal({ pub, lang, onClose }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  if (!pub) return null;
  const id = pub._id || pub.id;
  const title = lang === 'hi' ? (pub.title_hi || pub.title_en || 'PDF') : (pub.title_en || pub.title_hi || 'PDF');
  const viewUrl = `/api/publications/${id}/pdf`;
  const downloadUrl = `${viewUrl}?download=1`;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.82)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '96vw',
          maxWidth: 1000,
          height: '90vh',
          background: '#fff',
          borderRadius: 12,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '12px 18px',
            background: '#0a7a6e',
            color: '#fff',
          }}
        >
          <strong style={{ fontSize: '0.96rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            📄 {title}
          </strong>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <a
              href={viewUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                color: '#fff',
                fontSize: '0.8rem',
                background: 'rgba(255,255,255,0.18)',
                padding: '6px 12px',
                borderRadius: 6,
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              ↗ {lang === 'hi' ? 'नए टैब में खोलें' : 'Open in Tab'}
            </a>
            <a
              href={downloadUrl}
              download={pub.pdf_filename || title}
              style={{
                color: '#0a7a6e',
                fontSize: '0.8rem',
                background: '#fff',
                padding: '6px 12px',
                borderRadius: 6,
                textDecoration: 'none',
                fontWeight: 700,
              }}
            >
              ⬇️ {lang === 'hi' ? 'डाउनलोड' : 'Download'}
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#fff',
                fontSize: '1.6rem',
                lineHeight: 1,
                cursor: 'pointer',
                padding: '0 4px',
              }}
            >
              ×
            </button>
          </div>
        </div>
        <iframe
          src={viewUrl}
          title={title}
          style={{ width: '100%', flex: 1, border: 'none', background: '#f3f4f6' }}
        />
      </div>
    </div>
  );
}

function PubCard({ pub, lang, onView }) {
  const id = pub._id || pub.id;
  const title = lang === 'hi' ? (pub.title_hi || pub.title_en || '') : (pub.title_en || pub.title_hi || '');
  const desc  = lang === 'hi' ? (pub.description_hi || pub.description_en || '') : (pub.description_en || pub.description_hi || '');
  const downloadUrl = `/api/publications/${id}/pdf?download=1`;
  const dlName = pub.pdf_filename || title || 'publication.pdf';
  const isPdfCover = pub.cover_type === 'pdf';

  return (
    <div className="pub-card">
      <div className="pub-cover" style={{ cursor: 'pointer', position: 'relative' }} onClick={() => onView(pub)}>
        {pub.cover_url ? (
          isPdfCover ? (
            <>
              <iframe
                src={`${pub.cover_url}#toolbar=0&navpanes=0&scrollbar=0`}
                title={title}
                style={{ width: '100%', height: '100%', border: 'none', pointerEvents: 'none', background: '#f4f7f5' }}
              />
              <div style={{ position: 'absolute', inset: 0 }} />
            </>
          ) : (
            <img src={pub.cover_url} alt={title} />
          )
        ) : (
          <div className="pub-cover-placeholder">📄</div>
        )}
      </div>
      <div className="pub-body">
        <h3 className="pub-title">{title}</h3>
        {desc && <p className="pub-desc">{desc}</p>}
        {pub.pdf_size ? (
          <small style={{ display: 'block', color: '#6b7280', fontSize: '0.76rem', marginBottom: 10 }}>
            📄 PDF • {formatSize(pub.pdf_size)}
          </small>
        ) : null}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            onClick={() => onView(pub)}
            className="pub-download-btn"
            style={{
              background: '#0a7a6e',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            👁 {lang === 'hi' ? 'पीडीएफ देखें' : 'View PDF'}
          </button>
          <a
            href={downloadUrl}
            download={dlName}
            className="pub-download-btn"
            style={{
              background: 'transparent',
              color: '#0a7a6e',
              border: '1.5px solid #0a7a6e',
              textAlign: 'center',
            }}
          >
            ⬇️ {lang === 'hi' ? 'डाउनलोड करें' : 'Click To Download'}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function PublicationsPage() {
  const { lang, t } = useLang();
  const [pubs, setPubs]       = useState([]);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [viewingPub, setViewingPub] = useState(null);

  const load = (q = '') => {
    setLoading(true);
    api.get(`/publications${q ? `?search=${encodeURIComponent(q)}` : ''}`)
      .then(d => setPubs(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(search);
  };

  return (
    <>
      <Navbar />
      <div style={{ paddingTop: 66 }}>
        {/* Page Hero */}
        <div className="page-hero page-hero-publications">
          <div className="page-hero-content">
            <span className="section-tag">{t('Publications', 'प्रकाशन')}</span>
            <h1>{t('Publications & Resources', 'प्रकाशन एवं संसाधन')}</h1>
            <p>{t(
              'A collection of knowledge, experiences, and insights to promote environmental conservation and sustainable development',
              'पर्यावरण संरक्षण, सतत कृषि एवं ग्रामीण विकास को प्रोत्साहित करने हेतु अनुसंधान एवं क्षेत्रीय अनुभवों का संकलन'
            )}</p>
          </div>
        </div>

        {/* Search */}
        <div className="pub-search-wrap">
          <form onSubmit={handleSearch} className="pub-search-form">
            <input
              type="text"
              placeholder={t('Search publications...', 'प्रकाशन खोजें...')}
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                if (!e.target.value.trim()) load('');
              }}
              className="pub-search-input"
            />
            <button type="submit" className="pub-search-btn">🔍</button>
          </form>
        </div>

        {/* Publications Grid */}
        <section className="publications-section">
          {loading && <div className="spinner-wrap"><div className="spinner" /></div>}
          {!loading && pubs.length === 0 && (
            <div className="empty-state">
              <div className="icon">📚</div>
              <p>{t('No publications found.', 'कोई प्रकाशन नहीं मिला।')}</p>
            </div>
          )}
          {!loading && pubs.length > 0 && (
            <div className="publications-grid">
              {pubs.map(p => (
                <PubCard
                  key={p._id || p.id}
                  pub={p}
                  lang={lang}
                  onView={setViewingPub}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {viewingPub && (
        <PdfViewerModal
          pub={viewingPub}
          lang={lang}
          onClose={() => setViewingPub(null)}
        />
      )}

      <Footer />
    </>
  );
}
