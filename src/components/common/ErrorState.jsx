import React from 'react';
import { AlertCircle, RefreshCw, LogIn } from 'lucide-react';

export default function ErrorState({
  title = 'Firebase Connection Error',
  error = null,
  onRetry = null,
  onOpenAuth = null,
  minHeight = 240
}) {
  const errorMessage = error?.message || 'Unable to connect to Firebase Realtime Database.';
  const isPermissionDenied = errorMessage.toLowerCase().includes('permission') || errorMessage.toLowerCase().includes('denied');

  return (
    <div className="state-container" style={{ minHeight }}>
      <div className="state-icon" style={{ backgroundColor: 'var(--critical-red-bg)', color: 'var(--critical-red)' }}>
        <AlertCircle size={24} />
      </div>
      <p className="state-title" style={{ color: 'var(--critical-red)' }}>{title}</p>
      <p className="state-desc font-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
        {errorMessage}
      </p>

      {isPermissionDenied && (
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-standard)',
          borderRadius: 8,
          padding: '12px 16px',
          maxWidth: 520,
          textAlign: 'left',
          fontSize: 12,
          color: 'var(--text-muted)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6
        }}>
          <strong style={{ color: 'var(--text-primary)' }}>Firebase Security Rule Notice:</strong>
          <p>
            The Realtime Database returned <code>Permission denied</code> at path <code>/BIT_Solar</code>.
            This indicates that your Firebase database rules require authentication (<code>auth != null</code>).
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            {onOpenAuth && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onOpenAuth}
              >
                <LogIn size={13} />
                <span>Sign In with Firebase Account</span>
              </button>
            )}
          </div>
        </div>
      )}

      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry} style={{ marginTop: 8 }}>
          <RefreshCw size={14} />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  );
}
