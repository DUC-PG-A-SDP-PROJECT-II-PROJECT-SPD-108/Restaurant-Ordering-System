import React, { useEffect } from 'react';

/**
 * Reusable confirmation modal for destructive or important actions.
 */
export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  iconClass = 'fa-solid fa-trash-can'
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="confirm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}
    >
      <div
        className="confirm-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '400px',
          background: 'var(--bg-card, #ffffff)',
          color: 'var(--text-main, #1e293b)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '18px',
          padding: '1.5rem',
          boxShadow: '0 20px 45px rgba(0, 0, 0, 0.22)',
          textAlign: 'center',
          animation: 'fadeIn 0.16s ease-out'
        }}
      >
        <div
          style={{
            width: '54px',
            height: '54px',
            margin: '0 auto 1rem',
            borderRadius: '50%',
            background: 'rgba(239, 68, 68, 0.12)',
            color: '#ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.35rem'
          }}
        >
          <i className={iconClass}></i>
        </div>

        <h3
          id="confirm-modal-title"
          style={{
            margin: '0 0 0.5rem',
            fontSize: '1.15rem',
            fontWeight: 700,
            color: 'var(--text-main, #1e293b)'
          }}
        >
          {title}
        </h3>

        <p
          style={{
            margin: '0 0 1.4rem',
            fontSize: '0.93rem',
            lineHeight: 1.5,
            color: 'var(--text-muted, #64748b)'
          }}
        >
          {message}
        </p>

        <div
          style={{
            display: 'flex',
            gap: '0.75rem',
            justifyContent: 'center'
          }}
        >
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              padding: '0.7rem 1rem',
              borderRadius: '12px',
              border: '1px solid var(--border-color, #e2e8f0)',
              background: 'var(--bg-secondary, #f1f5f9)',
              color: 'var(--text-main, #334155)',
              fontWeight: 600,
              fontSize: '0.92rem',
              cursor: 'pointer'
            }}
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            style={{
              flex: 1,
              padding: '0.7rem 1rem',
              borderRadius: '12px',
              border: 'none',
              background: '#ef4444',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.92rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.28)'
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
