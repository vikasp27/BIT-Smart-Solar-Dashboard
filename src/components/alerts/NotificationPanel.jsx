import React, { useRef, useEffect } from 'react';
import { Bell, X, ShieldAlert, TriangleAlert, Info, CheckCircle2, Clock } from 'lucide-react';
import { formatTimeShort } from '../../utils/formatters';

export default function NotificationPanel({
  isOpen,
  onClose,
  notifications = [],
  onDismiss = null,
  onClearAll = null
}) {
  const panelRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'security':
        return <ShieldAlert size={16} color="#F87171" />;
      case 'critical':
      case 'error':
        return <TriangleAlert size={16} color="#F87171" />;
      case 'warning':
        return <TriangleAlert size={16} color="#FBBF24" />;
      case 'normal':
        return <CheckCircle2 size={16} color="#22C55E" />;
      default:
        return <Info size={16} color="#38BDF8" />;
    }
  };

  return (
    <div className="notification-popover" ref={panelRef}>
      <div className="notification-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Bell size={15} color="#38BDF8" />
          <span style={{ fontWeight: 650, fontSize: 13, color: 'var(--text-primary)' }}>
            System Notifications ({notifications.length})
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {notifications.length > 0 && onClearAll && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ padding: '2px 8px', fontSize: 11 }}
              onClick={onClearAll}
            >
              Clear
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            style={{ width: 26, height: 26, border: 'none' }}
            onClick={onClose}
            aria-label="Close notification panel"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="notification-list">
        {notifications.length === 0 ? (
          <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <CheckCircle2 size={24} color="#22C55E" style={{ margin: '0 auto 8px' }} />
            <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>All Clear</p>
            <p style={{ fontSize: 12 }}>No active security, environment, or connectivity alerts.</p>
          </div>
        ) : (
          notifications.map((item) => (
            <div key={item.id} className="notification-item">
              <div style={{ flexShrink: 0, marginTop: 2 }}>{getIcon(item.type)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 12.5 }}>
                    {item.title}
                  </span>
                  {item.timestamp && (
                    <span style={{ fontSize: 10.5, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Clock size={10} />
                      {formatTimeShort(item.timestamp)}
                    </span>
                  )}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 11.5, lineHeight: 1.35 }}>
                  {item.message}
                </p>
                {item.source && (
                  <span style={{
                    display: 'inline-block',
                    marginTop: 4,
                    fontSize: 10,
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    Source: {item.source}
                  </span>
                )}
              </div>
              {onDismiss && (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
                  onClick={() => onDismiss(item.id)}
                  aria-label="Dismiss notification"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
