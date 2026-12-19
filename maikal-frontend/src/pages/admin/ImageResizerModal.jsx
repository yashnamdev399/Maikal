import { useState, useEffect, useRef, useCallback } from 'react';

const RATIOS = [
  { id: 'free', label: 'Original', ratio: null },
  { id: '4:3',  label: '4:3 (Activity)', ratio: 4 / 3 },
  { id: '4:5',  label: '4:5 (Gallery)', ratio: 4 / 5 },
  { id: '1:1',  label: '1:1 (Square)', ratio: 1 },
  { id: '16:9', label: '16:9 (Wide)', ratio: 16 / 9 },
];

const WIDTH_PRESETS = [1400, 1080, 800, 600];

const BG_OPTIONS = [
  { color: '#f4f7f5', label: 'Soft' },
  { color: '#ffffff', label: 'White' },
  { color: '#0a7a6e', label: 'Teal' },
  { color: '#111827', label: 'Dark' },
];

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Reusable HTML5 Canvas Image Resizer, Cropper & Compressor for Admin Panel.
 * Works with either a File object or an existing image URL/Data URI.
 */
export default function ImageResizerModal({
  file,
  src,
  filename = 'resized-image.jpg',
  defaultRatio = '4:3',
  onApply,
  onClose,
}) {
  const canvasRef = useRef(null);
  const [imgEl, setImgEl] = useState(null);
  const [origSize, setOrigSize] = useState(file ? file.size : 0);
  const [origDims, setOrigDims] = useState({ w: 0, h: 0 });

  const [ratioId, setRatioId] = useState(defaultRatio);
  const [fitMode, setFitMode] = useState('contain'); // 'contain' | 'cover'
  const [bgColor, setBgColor] = useState('#f4f7f5');
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0); // -100 to 100
  const [offsetY, setOffsetY] = useState(0); // -100 to 100
  const [rotation, setRotation] = useState(0); // degrees
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  const [maxWidth, setMaxWidth] = useState(1080);
  const [quality, setQuality] = useState(82); // 30 - 100

  const [outDims, setOutDims] = useState({ w: 0, h: 0 });
  const [estBytes, setEstBytes] = useState(0);
  const [applying, setApplying] = useState(false);

  // Load image from File or src URL/DataURI
  useEffect(() => {
    let objectUrl = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImgEl(img);
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
    };

    if (file) {
      setOrigSize(file.size);
      objectUrl = URL.createObjectURL(file);
      img.src = objectUrl;
    } else if (src) {
      // Estimate base64 byte size if data URI
      if (src.startsWith('data:')) {
        const commaIdx = src.indexOf(',');
        const b64Len = commaIdx >= 0 ? src.length - commaIdx - 1 : src.length;
        setOrigSize(Math.round((b64Len * 3) / 4));
      } else {
        setOrigSize(0);
      }
      img.src = src;
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, src]);

  const computeOutputDims = useCallback(() => {
    if (!imgEl) return { w: 0, h: 0 };
    const isRotated90 = Math.abs(rotation % 180) === 90;
    const srcW = isRotated90 ? imgEl.naturalHeight : imgEl.naturalWidth;
    const srcH = isRotated90 ? imgEl.naturalWidth : imgEl.naturalHeight;

    const chosen = RATIOS.find(r => r.id === ratioId);
    const ratio = chosen && chosen.ratio ? chosen.ratio : srcW / srcH;

    let outW = Math.min(maxWidth, srcW > 0 ? Math.max(srcW, 200) : maxWidth);
    if (ratio >= 1) {
      outW = maxWidth;
      const outH = Math.round(outW / ratio);
      return { w: outW, h: Math.max(100, outH) };
    }
    const outH = maxWidth;
    outW = Math.round(outH * ratio);
    return { w: Math.max(100, outW), h: outH };
  }, [imgEl, ratioId, maxWidth, rotation]);

  // Draw current transform onto a target canvas
  const drawToCanvas = useCallback((canvas, targetW, targetH) => {
    if (!canvas || !imgEl || targetW <= 0 || targetH <= 0) return;
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, targetW, targetH);

    const isRotated90 = Math.abs(rotation % 180) === 90;
    const effW = isRotated90 ? imgEl.naturalHeight : imgEl.naturalWidth;
    const effH = isRotated90 ? imgEl.naturalWidth : imgEl.naturalHeight;

    const scaleX = targetW / effW;
    const scaleY = targetH / effH;
    const baseScale = fitMode === 'cover'
      ? Math.max(scaleX, scaleY)
      : Math.min(scaleX, scaleY);
    const finalScale = baseScale * zoom;

    const shiftX = (offsetX / 100) * (targetW * 0.5);
    const shiftY = (offsetY / 100) * (targetH * 0.5);

    ctx.translate(targetW / 2 + shiftX, targetH / 2 + shiftY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -finalScale : finalScale, flipV ? -finalScale : finalScale);
    ctx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2);
    ctx.restore();
  }, [imgEl, bgColor, rotation, fitMode, zoom, offsetX, offsetY, flipH, flipV]);

  // Update preview canvas and estimated size
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const { w, h } = computeOutputDims();
    setOutDims({ w, h });
    drawToCanvas(canvasRef.current, w, h);

    // Debounce blob size estimation for smooth slider dragging
    const timer = setTimeout(() => {
      if (!canvasRef.current) return;
      canvasRef.current.toBlob(
        (blob) => {
          if (blob) setEstBytes(blob.size);
        },
        'image/jpeg',
        quality / 100
      );
    }, 120);

    return () => clearTimeout(timer);
  }, [imgEl, computeOutputDims, drawToCanvas, quality]);

  const resetControls = () => {
    setRatioId(defaultRatio);
    setFitMode('contain');
    setBgColor('#f4f7f5');
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setMaxWidth(1080);
    setQuality(82);
  };

  const handleApply = () => {
    if (!canvasRef.current || !imgEl) return;
    setApplying(true);
    const safeName = filename.replace(/\.[^.]+$/, '') + '.jpg';
    canvasRef.current.toBlob(
      (blob) => {
        setApplying(false);
        if (!blob) return;
        const resizedFile = new File([blob], safeName, { type: 'image/jpeg' });
        const previewUrl = URL.createObjectURL(blob);
        onApply(resizedFile, previewUrl, {
          width: outDims.w,
          height: outDims.h,
          size: blob.size,
        });
      },
      'image/jpeg',
      quality / 100
    );
  };

  const savingsPct = origSize > 0 && estBytes > 0
    ? Math.round(((origSize - estBytes) / origSize) * 100)
    : 0;

  return (
    <div
      className="modal-overlay open"
      style={{ zIndex: 1200 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="modal resizer-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 860, width: '96vw' }}
      >
        <div className="modal-header">
          <h3>✂️ Resize, Crop & Compress Image</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="modal-body resizer-body">
          {/* Left: Live Preview */}
          <div className="resizer-preview-col">
            <div className="resizer-canvas-box">
              <canvas ref={canvasRef} className="resizer-canvas" />
            </div>
            <div className="resizer-stats">
              <div>
                <span className="resizer-stat-lbl">Original</span>
                <strong>{origDims.w ? `${origDims.w}×${origDims.h}` : '—'}</strong>
                {origSize > 0 && <small>{formatBytes(origSize)}</small>}
              </div>
              <span className="resizer-stat-arrow">→</span>
              <div>
                <span className="resizer-stat-lbl">New Output</span>
                <strong>{outDims.w ? `${outDims.w}×${outDims.h}` : '—'}</strong>
                {estBytes > 0 && <small>{formatBytes(estBytes)}</small>}
              </div>
              {origSize > 0 && estBytes > 0 && savingsPct > 0 && (
                <span className="resizer-saving-badge">↓ {savingsPct}% smaller</span>
              )}
            </div>
          </div>

          {/* Right: Controls */}
          <div className="resizer-controls-col">
            <div className="resizer-ctrl-group">
              <label>Aspect Ratio</label>
              <div className="resizer-btn-row">
                {RATIOS.map(r => (
                  <button
                    key={r.id}
                    type="button"
                    className={`resizer-chip${ratioId === r.id ? ' active' : ''}`}
                    onClick={() => setRatioId(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="resizer-ctrl-group">
              <label>Fit Mode</label>
              <div className="resizer-btn-row">
                <button
                  type="button"
                  className={`resizer-chip${fitMode === 'contain' ? ' active' : ''}`}
                  onClick={() => setFitMode('contain')}
                >
                  Contain (No Crop)
                </button>
                <button
                  type="button"
                  className={`resizer-chip${fitMode === 'cover' ? ' active' : ''}`}
                  onClick={() => setFitMode('cover')}
                >
                  Cover (Fill Frame)
                </button>
              </div>
            </div>

            {fitMode === 'contain' && (
              <div className="resizer-ctrl-group">
                <label>Background Fill</label>
                <div className="resizer-btn-row">
                  {BG_OPTIONS.map(b => (
                    <button
                      key={b.color}
                      type="button"
                      className={`resizer-chip${bgColor === b.color ? ' active' : ''}`}
                      onClick={() => setBgColor(b.color)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <span style={{
                        width: 12, height: 12, borderRadius: '50%',
                        background: b.color, border: '1px solid #cbd5e1', display: 'inline-block'
                      }} />
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="resizer-ctrl-group">
              <label>Zoom: <strong>{Math.round(zoom * 100)}%</strong></label>
              <input type="range" min="0.5" max="2.5" step="0.05" value={zoom} onChange={e => setZoom(parseFloat(e.target.value))} />
            </div>

            <div className="resizer-grid-2">
              <div className="resizer-ctrl-group">
                <label>Move Left / Right: <strong>{offsetX}</strong></label>
                <input type="range" min="-100" max="100" step="1" value={offsetX} onChange={e => setOffsetX(parseInt(e.target.value, 10))} />
              </div>
              <div className="resizer-ctrl-group">
                <label>Move Up / Down: <strong>{offsetY}</strong></label>
                <input type="range" min="-100" max="100" step="1" value={offsetY} onChange={e => setOffsetY(parseInt(e.target.value, 10))} />
              </div>
            </div>

            <div className="resizer-ctrl-group">
              <label>Rotate & Flip</label>
              <div className="resizer-btn-row">
                <button type="button" className="resizer-chip" onClick={() => setRotation(r => (r - 90 + 360) % 360)}>↺ -90°</button>
                <button type="button" className="resizer-chip" onClick={() => setRotation(r => (r + 90) % 360)}>↻ +90°</button>
                <button type="button" className={`resizer-chip${flipH ? ' active' : ''}`} onClick={() => setFlipH(v => !v)}>⇄ Flip H</button>
                <button type="button" className={`resizer-chip${flipV ? ' active' : ''}`} onClick={() => setFlipV(v => !v)}>⇅ Flip V</button>
              </div>
            </div>

            <div className="resizer-ctrl-group">
              <label>Max Output Size (px): <strong>{maxWidth}px</strong></label>
              <div className="resizer-btn-row" style={{ marginBottom: 6 }}>
                {WIDTH_PRESETS.map(w => (
                  <button
                    key={w}
                    type="button"
                    className={`resizer-chip${maxWidth === w ? ' active' : ''}`}
                    onClick={() => setMaxWidth(w)}
                  >
                    {w}px
                  </button>
                ))}
              </div>
              <input type="range" min="400" max="1600" step="40" value={maxWidth} onChange={e => setMaxWidth(parseInt(e.target.value, 10))} />
            </div>

            <div className="resizer-ctrl-group">
              <label>Compression Quality: <strong>{quality}%</strong> <small style={{ color: '#6b7280' }}>(lower = smaller file)</small></label>
              <input type="range" min="30" max="100" step="2" value={quality} onChange={e => setQuality(parseInt(e.target.value, 10))} />
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button type="button" className="btn-cancel" onClick={resetControls}>↺ Reset</button>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="button" className="btn-save" onClick={handleApply} disabled={applying}>
              {applying ? 'Applying…' : '✅ Apply & Use Image'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

