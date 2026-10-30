import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, HelpCircle } from 'lucide-react';
import { formatTimeShort } from '../../utils/formatters';

const ICONS = {
  normal: CheckCircle2,
  warning: AlertTriangle,
  critical: AlertCircle,
  info: Info,
  neutral: HelpCircle
};

export default function AlertBanner({
  title = 'System Alert',
  description = '',
  severity = 'neutral', // 'normal' | 'warning' | 'critical' | 'info' | 'neutral'
  source = 'ESP32', // 'ESP32' | 'Dashboard estimate'
  timestamp = null,
  className = ''
}) {
  const Icon = ICONS[severity] || HelpCircle;

  return (
    <div className={`alert-banner ${severity} ${className}`} role="alert">
      <div style={{ flexShrink: 0, marginTop: 1 }}>
        <Icon size={18} />
      </div>

      <div className="alert-content">
        <div className="alert-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="alert-title">{title}</span>
            {source && <span className="alert-source-badge">{source}</span>}
          </div>
          {timestamp && (
            <span style={{ fontSize: 11, color: 'inherit', opacity: 0.75, fontFamily: 'var(--font-mono)' }}>
              {formatTimeShort(timestamp)}
            </span>
          )}
        </div>
        <p className="alert-desc">{description || 'No detailed message provided.'}</p>
      </div>
    </div>
  );
}
