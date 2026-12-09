import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function PhotoViewer({ photo, onClose }) {
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!photo) {
    return null;
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return createPortal(
    <div className="photo-viewer" onClick={handleBackdropClick} role="dialog" aria-label={photo.title}>
      <figure className="photo-viewer-frame">
        <img src={photo.url} alt={photo.title} />
        <figcaption>{photo.title}</figcaption>
      </figure>
      <button type="button" className="photo-viewer-close" onClick={onClose} aria-label="Close photo">
        <X size={20} />
      </button>
    </div>,
    document.body
  );
}
