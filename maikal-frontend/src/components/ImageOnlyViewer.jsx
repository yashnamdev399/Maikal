import { useState, useEffect, useRef } from 'react';

export default function ImageOnlyViewer({ images, startIndex = 0, onClose }) {
  const [current, setCurrent] = useState(startIndex);
  const touchStartX = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (images.length > 1 && e.key === 'ArrowRight') {
        setCurrent(c => (c + 1) % images.length);
      }
      if (images.length > 1 && e.key === 'ArrowLeft') {
        setCurrent(c => (c - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [images.length, onClose]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || images.length <= 1) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) setCurrent(c => (c + 1) % images.length);
      else setCurrent(c => (c - 1 + images.length) % images.length);
    }
    touchStartX.current = null;
  };

  if (!images || images.length === 0) return null;

  return (
    <div
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0, 0, 0, 0.94)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        aria-label="Close"
        style={{
          position: 'fixed',
          top: 18,
          right: 22,
          width: 42,
          height: 42,
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.16)',
          border: 'none',
          color: '#fff',
          fontSize: '1.8rem',
          lineHeight: 1,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10001,
        }}
      >
        ×
      </button>

      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setCurrent(c => (c - 1 + images.length) % images.length);
          }}
          aria-label="Previous image"
          style={{
            position: 'fixed',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            color: '#fff',
            fontSize: '3.2rem',
            lineHeight: 1,
            cursor: 'pointer',
            zIndex: 10001,
            padding: 10,
          }}
        >
          &#8249;
        </button>
      )}

      <img
        src={images[current]}
        alt=""
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '90vw',
          maxHeight: '88vh',
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          borderRadius: 6,
          display: 'block',
          userSelect: 'none',
        }}
      />

      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setCurrent(c => (c + 1) % images.length);
          }}
          aria-label="Next image"
          style={{
            position: 'fixed',
            right: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            color: '#fff',
            fontSize: '3.2rem',
            lineHeight: 1,
            cursor: 'pointer',
            zIndex: 10001,
            padding: 10,
          }}
        >
          &#8250;
        </button>
      )}

      {images.length > 1 && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            color: 'rgba(255, 255, 255, 0.88)',
            fontSize: '0.9rem',
            fontWeight: 600,
            zIndex: 10001,
            pointerEvents: 'none',
          }}
        >
          {current + 1} / {images.length}
        </div>
      )}
    </div>
  );
}

