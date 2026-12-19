import { useState, useEffect } from 'react';
import { api } from '../../../utils/api';
import { toast } from '../../../components/Toast';
import Modal from '../Modal';
import ImageResizerModal from '../ImageResizerModal';

const EMPTY = { caption_en:'', caption_hi:'', category:'' };

export default function GalleryTab() {
  const [imgs, setImgs]         = useState([]);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [file, setFile]         = useState(null);
  const [preview, setPreview]   = useState('');
  const [resizerOpen, setResizerOpen] = useState(false);
  const [saving, setSaving]     = useState(false);

  const load = () => api.get('/gallery').then(d => setImgs(d.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setFile(null);
    setPreview('');
    setModal(true);
  };

  const openEdit = (g) => {
    setEditing(g);
    setForm({
      caption_en: g.caption_en || '',
      caption_hi: g.caption_hi || '',
      category: g.category || '',
    });
    setFile(null);
    setPreview(g.image_url || '');
    setModal(true);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const save = async () => {
    if (!editing && !file) {
      toast('Please select an image file to upload', 'error');
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      if (file) formData.append('image', file);
      formData.append('caption_en', form.caption_en);
      formData.append('caption_hi', form.caption_hi);
      formData.append('category', form.category);

      if (editing) {
        await api.upload('PUT', `/gallery/${editing._id || editing.id}`, formData);
        toast('Image updated!');
      } else {
        await api.upload('POST', '/gallery', formData);
        toast('Image added!');
      }
      setModal(false);
      load();
    } catch (e) {
      toast(e.message || 'Error saving image', 'error');
    } finally {
      setSaving(false);
    }
  };

  const del = async (id) => {
    if (!confirm('Remove this image?')) return;
    try {
      await api.delete(`/gallery/${id}`);
      toast('Removed');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="tab-panel active">
      <div className="toolbar">
        <div className="page-title">🖼️ Gallery</div>
        <button className="add-btn" onClick={openNew}>+ Add Image</button>
      </div>
      <div className="gallery-admin-grid">
        {imgs.map(g => (
          <div key={g._id || g.id} className="gallery-admin-item">
            <img src={g.image_url} alt={g.caption_en || ''} onError={e => { e.target.src='https://via.placeholder.com/160x160?text=Image'; }} />
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
              color: '#fff', padding: '16px 8px 6px', fontSize: '0.75rem',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:'70%'}}>
                {g.caption_en || g.caption_hi || 'No caption'}
              </span>
              <button
                type="button"
                onClick={() => openEdit(g)}
                title="Edit details"
                style={{
                  background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff',
                  borderRadius: 4, padding: '2px 6px', fontSize: '11px', cursor: 'pointer'
                }}
              >✏️</button>
            </div>
            <button className="del-overlay" onClick={() => del(g._id || g.id)} title="Delete">🗑</button>
          </div>
        ))}
        {!imgs.length && <p style={{padding:20,color:'#6b7280'}}>No images yet. Add some!</p>}
      </div>

      {modal && (
        <Modal title={editing ? "Edit Gallery Image" : "Add Gallery Image"} onClose={() => setModal(false)} onSave={save} saving={saving}>
          <div className="form-group">
            <label>{editing ? "Replace Image (optional)" : "Upload Image *"}</label>
            <small style={{ display: 'block', color: '#6b7280', fontSize: '.76rem', marginBottom: 6 }}>
              Instagram Post size <strong>4:5 (1080×1350)</strong> recommended. Full image is shown without cropping.
            </small>
            <input type="file" accept="image/*" onChange={handleFileChange} required={!editing} />
            {preview && (
              <div style={{ marginTop: 10, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                <img
                  src={preview}
                  alt="Preview"
                  style={{
                    width: 150,
                    aspectRatio: '4 / 5',
                    objectFit: 'contain',
                    borderRadius: 8,
                    background: '#f4f7f5',
                    border: '1px solid #e2e8f0',
                    display: 'block',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => setResizerOpen(true)}
                    style={{ padding: '8px 14px', fontSize: '.84rem', fontWeight: 600 }}
                  >
                    ✂️ Resize / Crop / Compress
                  </button>
                  {file && (
                    <small style={{ color: '#6b7280', fontSize: '.76rem' }}>
                      File size: <strong>{(file.size / 1024).toFixed(0)} KB</strong>
                    </small>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Title (English)</span>
              <small style={{ color: form.caption_en.length >= 75 ? '#dc2626' : '#6b7280', fontWeight: 500 }}>
                {form.caption_en.length}/75
              </small>
            </label>
            <input
              value={form.caption_en}
              onChange={set('caption_en')}
              maxLength={75}
              placeholder="Short photo title (max 75 characters)"
            />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>शीर्षक (हिंदी)</span>
              <small style={{ color: form.caption_hi.length >= 75 ? '#dc2626' : '#6b7280', fontWeight: 500 }}>
                {form.caption_hi.length}/75
              </small>
            </label>
            <input
              value={form.caption_hi}
              onChange={set('caption_hi')}
              maxLength={75}
              placeholder="फोटो का छोटा शीर्षक (अधिकतम 75 अक्षर)"
            />
          </div>
          <small style={{ display: 'block', color: '#6b7280', fontSize: '.75rem', marginBottom: 12 }}>
            Gallery shows only photo + title (auto-switches with language). Add extra content/descriptions in <strong>Activities</strong>.
          </small>
          <div className="form-group"><label>Category</label><input value={form.category} onChange={set('category')} placeholder="Farm, Event, Products…" /></div>
        </Modal>
      )}
      {resizerOpen && preview && (
        <ImageResizerModal
          file={file}
          src={!file ? preview : undefined}
          filename={file?.name || 'gallery-image.jpg'}
          defaultRatio="4:5"
          onApply={(resizedFile, resizedPreview, info) => {
            setFile(resizedFile);
            setPreview(resizedPreview);
            setResizerOpen(false);
            toast(`Image updated (${info.width}×${info.height}, ${(info.size / 1024).toFixed(0)} KB)`);
          }}
          onClose={() => setResizerOpen(false)}
        />
      )}
    </div>
  );
}
