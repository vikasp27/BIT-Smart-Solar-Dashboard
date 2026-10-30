import React from 'react';

/**
 * StatusBadge Component
 * Types: 'normal' | 'warning' | 'critical' | 'info' | 'neutral'
 */
export default function StatusBadge({ type = 'neutral', label, icon: Icon, className = '' }) {
  const safeType = ['normal', 'warning', 'critical', 'info', 'neutral'].includes(type) ? type : 'neutral';

  return (
    <span className={`status-badge ${safeType} ${className}`} role="status">
      {Icon ? <Icon size={12} strokeWidth={2.5} /> : <span className="status-indicator-dot" />}
      <span>{label || 'Unknown'}</span>
    </span>
  );
}
