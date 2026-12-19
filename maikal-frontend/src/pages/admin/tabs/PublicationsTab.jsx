import { useState, useEffect } from 'react';
import { api } from '../../../utils/api';
import { toast } from '../../../components/Toast';
import Modal from '../Modal';

const EMPTY = { title_en:'', title_hi:'', description_en:'', description_hi:'' };
const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB

function formatSize(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function PublicationsTab() {
  const [pubs, setPubs]           = useState([]);
  const [modal, setModal]         = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY);
  const [coverFile, setCoverFile] = useState(null);
  const [pdfFile, setPdfFile]     = useState(null);
  const [pdfError, setPdfError]   = useState('');
  const [saving, setSaving]       = useState(false);

  const load = () => api.get('/publications').then(d => setPubs(d.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const open = (p = null) => {
    setEditing(p);
    setForm(p ? { title_en: p.title_en||'', title_hi: p.title_hi||'', description_en: p.description_en||'', description_hi: p.description_hi||'' } : EMPTY);
    setCoverFile(null);
    setPdfFile(null);
    setPdfError('');
    setModal(true);
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) { setCoverFile(null); return; }
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImg = file.type.startsWith('image/');
    if (!isPdf && !isImg) {
      toast('Cover must be an image (JPG, PNG, WEBP) or PDF file.', 'error');
      setCoverFile(null);
      e.target.value = '';
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      toast(`Cover file is too large (${formatSize(file.size)}). Maximum allowed size is 100 MB.`, 'error');
      setCoverFile(null);
      e.target.value = '';
      return;
    }
    setCoverFile(file);
  };

  const handlePdfChange = (e) => {
    const file = e.target.files?.[0];
    setPdfError('');
    if (!file) {
      setPdfFile(null);
      return;
    }
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      const msg = 'Only PDF files are allowed. Please select a valid .pdf file.';
      setPdfError(msg);
      toast(msg, 'error');
      setPdfFile(null);
      e.target.value = '';
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      const msg = `PDF file is too large (${formatSize(file.size)}). Maximum allowed size is 100 MB.`;
      setPdfError(msg);
      toast(msg, 'error');
      setPdfFile(null);
      e.target.value = '';
      return;
    }
    setPdfFile(file);
  };

  const save = async () => {
    if (pdfError) {
      toast(pdfError, 'error');
      return;
    }
    if (!editing && !pdfFile) {
      const msg = 'PDF file is required.';
      setPdfError(msg);
      toast(msg, 'error');
      return;
    }
    if (pdfFile && pdfFile.size > MAX_PDF_BYTES) {
      const msg = `PDF file is too large (${formatSize(pdfFile.size)}). Maximum allowed size is 100 MB.`;
      setPdfError(msg);
      toast(msg, 'error');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('cover', coverFile);
      if (pdfFile)   fd.append('pdf', pdfFile);
      if (editing) await api.upload('PUT', `/publications/${editing._id || editing.id}`, fd);
      else         await api.upload('POST', '/publications', fd);
      toast(editing ? 'Publication updated!' : 'Publication added!');
      setModal(false);
      load();
    } catch (e) {
      toast(e.message || 'Upload failed. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const del = async (id) => {
    if (!confirm('Delete this publication?')) return;
    try {
      await api.delete(`/publications/${id}`);
      toast('Deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="tab-panel active">
      <div className="toolbar">
        <div>
          <div className="page-title">📚 Publications</div>
          <small style={{ color: '#6b7280', fontSize: '.78rem' }}>
            Supports PDF viewing & downloading — maximum PDF upload size: <strong>100 MB</strong>.
          </small>
        </div>
        <button className="add-btn" onClick={() => open()}>+ Add Publication</button>
      </div>
      <table className="data-table">
        <thead><tr><th>Cover</th><th>Title</th><th>PDF</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>
          {pubs.map(p => {
            const pdfViewUrl = `/api/publications/${p._id || p.id}/pdf`;
            const pdfDownloadUrl = `${pdfViewUrl}?download=1`;
            const dlName = p.pdf_filename || p.title_en || p.title_hi || 'publication.pdf';
            const isPdfCover = p.cover_type === 'pdf';
            return (
              <tr key={p._id || p.id}>
                <td>
                  {p.cover_url ? (
                    isPdfCover ? (
                      <a href={p.cover_url} target="_blank" rel="noreferrer" title="View Cover PDF" style={{ display: 'inline-block', position: 'relative', width: 48, height: 64, borderRadius: 4, overflow: 'hidden', border: '1px solid #cbd5e1', background: '#f4f7f5' }}>
                        <iframe src={`${p.cover_url}#toolbar=0&navpanes=0&scrollbar=0`} title="Cover PDF" style={{ width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }} />
                      </a>
                    ) : (
                      <img src={p.cover_url} alt="" style={{width:48,height:64,objectFit:'cover',borderRadius:4}}/>
                    )
                  ) : (
                    <span style={{ fontSize: '1.2rem' }}>📄</span>
                  )}
                </td>
                <td>
                  <strong>{p.title_en || '—'}</strong>
                  <br />
                  <small style={{color:'#6b7280'}}>{p.title_hi}</small>
                </td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <a href={pdfViewUrl} target="_blank" rel="noreferrer" style={{ color: '#0a7a6e', fontSize: '.82rem', fontWeight: 600 }}>
                      👁 View PDF
                    </a>
                    <a href={pdfDownloadUrl} download={dlName} style={{ color: '#2563eb', fontSize: '.8rem' }}>
                      ⬇️ Download {p.pdf_size ? `(${formatSize(p.pdf_size)})` : ''}
                    </a>
                    {p.pdf_filename && (
                      <small style={{ color: '#6b7280', fontSize: '.72rem', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={p.pdf_filename}>
                        {p.pdf_filename}
                      </small>
                    )}
                  </div>
                </td>
                <td style={{fontSize:'.82rem',color:'#6b7280'}}>{new Date(p.createdAt || p.created_at).toLocaleDateString('en-IN')}</td>
                <td className="action-btns">
                  <button className="edit-btn" onClick={() => open(p)}>Edit</button>
                  <button className="del-btn"  onClick={() => del(p._id || p.id)}>Delete</button>
                </td>
              </tr>
            );
          })}
          {!pubs.length && <tr><td colSpan={5} style={{textAlign:'center',padding:24,color:'#6b7280'}}>No publications yet</td></tr>}
        </tbody>
      </table>

      {modal && (
        <Modal title={editing ? 'Edit Publication' : 'Add Publication'} onClose={() => setModal(false)} onSave={save} saving={saving}>
          <div className="form-group"><label>Title (English)</label><input value={form.title_en} onChange={set('title_en')} /></div>
          <div className="form-group"><label>शीर्षक (हिंदी)</label><input value={form.title_hi} onChange={set('title_hi')} /></div>
          <div className="form-group"><label>Description (English)</label><textarea rows={3} value={form.description_en} onChange={set('description_en')} /></div>
          <div className="form-group"><label>विवरण (हिंदी)</label><textarea rows={3} value={form.description_hi} onChange={set('description_hi')} /></div>
          <div className="form-group">
            <label>Cover Image or PDF {editing ? '(leave blank to keep existing)' : ''}</label>
            <small style={{ display: 'block', color: '#6b7280', fontSize: '.75rem', marginBottom: 6 }}>
              Supports both <strong>Image (JPG, PNG, WEBP)</strong> and <strong>PDF</strong> (Max 100 MB).
            </small>
            {editing?.cover_url && !coverFile && (
              editing.cover_type === 'pdf' ? (
                <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 64, height: 84, borderRadius: 4, overflow: 'hidden', border: '1px solid #cbd5e1', background: '#f4f7f5' }}>
                    <iframe src={`${editing.cover_url}#toolbar=0&navpanes=0&scrollbar=0`} title="Cover PDF" style={{ width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }} />
                  </div>
                  <a href={editing.cover_url} target="_blank" rel="noreferrer" style={{ color: '#0a7a6e', fontSize: '.8rem', fontWeight: 600 }}>
                    👁 View Cover PDF
                  </a>
                </div>
              ) : (
                <img src={editing.cover_url} alt="" style={{width:60,height:80,objectFit:'cover',borderRadius:4,marginBottom:6,display:'block'}}/>
              )
            )}
            <input type="file" accept="image/*,application/pdf,.pdf" onChange={handleCoverChange} />
            {coverFile && (
              <small style={{ display: 'block', color: '#15803d', marginTop: 4, fontWeight: 600 }}>
                ✅ Selected cover: {coverFile.name} ({formatSize(coverFile.size)})
              </small>
            )}
          </div>
          <div className="form-group">
            <label>PDF File {editing ? '(leave blank to keep existing)' : '*'} — <small style={{ color: '#6b7280', fontWeight: 500 }}>Max 100 MB</small></label>
            {editing && !pdfFile && (
              <p style={{ fontSize: '.8rem', color: '#6b7280', marginBottom: 6 }}>
                Current:{' '}
                <a href={`/api/publications/${editing._id || editing.id}/pdf`} target="_blank" rel="noreferrer" style={{ color: '#0a7a6e', fontWeight: 600 }}>
                  👁 View PDF
                </a>
                {editing.pdf_size ? ` (${formatSize(editing.pdf_size)})` : ''}
              </p>
            )}
            <input type="file" accept="application/pdf,.pdf" onChange={handlePdfChange} />
            {pdfFile && !pdfError && (
              <small style={{ display: 'block', color: '#15803d', marginTop: 6, fontWeight: 600 }}>
                ✅ Selected: {pdfFile.name} ({formatSize(pdfFile.size)})
              </small>
            )}
            {pdfError && (
              <small style={{ display: 'block', color: '#dc2626', marginTop: 6, fontWeight: 600 }}>
                ⚠️ {pdfError}
              </small>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
