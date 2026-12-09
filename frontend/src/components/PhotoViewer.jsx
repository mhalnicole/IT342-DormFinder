import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function PhotoViewer({ gallery, onClose }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (gallery) {
      setIndex(gallery.startIndex || 0);
    }
  }, [gallery]);

  useEffect(() => {
    function handleKey(event) {
      if (!gallery) {
        return;
      }
      if (event.key === 'Escape') {
        onClose();
      }
      if (event.key === 'ArrowRight') {
        showNext();
      }
      if (event.key === 'ArrowLeft') {
        showPrevious();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  if (!gallery || gallery.photos.length === 0) {
    return null;
  }

  const total = gallery.photos.length;
  const hasMany = total > 1;

  function showNext() {
    setIndex((index + 1) % total);
  }

  function showPrevious() {
    setIndex((index - 1 + total) % total);
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  function thumbClass(position) {
    if (position === index) {
      return 'viewer-thumb viewer-thumb-active';
    }
    return 'viewer-thumb';
  }

  let caption = gallery.title;
  if (hasMany) {
    caption = gallery.title + ' (' + (index + 1) + ' of ' + total + ')';
  }

  return createPortal(
    <div className="photo-viewer" onClick={handleBackdropClick} role="dialog" aria-label={gallery.title}>
      <figure className="photo-viewer-frame">
        <img key={gallery.photos[index]} src={gallery.photos[index]} alt={caption} />
        <figcaption>{caption}</figcaption>
        {hasMany && (
          <div className="viewer-thumbs">
            {gallery.photos.map((url, position) => (
              <button key={url} type="button" className={thumbClass(position)} onClick={() => setIndex(position)} aria-label={'Show photo ' + (position + 1)}>
                <img src={url} alt="" />
              </button>
            ))}
          </div>
        )}
      </figure>

      {hasMany && (
        <>
          <button type="button" className="viewer-arrow viewer-arrow-left" onClick={showPrevious} aria-label="Previous photo">
            <ChevronLeft size={24} />
          </button>
          <button type="button" className="viewer-arrow viewer-arrow-right" onClick={showNext} aria-label="Next photo">
            <ChevronRight size={24} />
          </button>
        </>
      )}

      <button type="button" className="photo-viewer-close" onClick={onClose} aria-label="Close photo">
        <X size={20} />
      </button>
    </div>,
    document.body
  );
}
