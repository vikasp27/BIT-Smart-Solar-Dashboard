import React from 'react';
import StatusBadge from '../common/StatusBadge';

export default function MetricCard({
  icon: Icon,
  label,
  value = 'N/A',
  unit = '',
  accent = 'green',
  secondaryText = '',
  badge = null,
  badgeType = 'neutral'
}) {
  return (
    <div className="metric-card">
      <div className="metric-card-top">
        <span className="metric-label">{label}</span>
        {Icon && (
          <div className={`metric-icon-box ${accent}`}>
            <Icon size={18} strokeWidth={2} />
          </div>
        )}
      </div>

      <div className="metric-value-row">
        <span className="metric-value tabular-nums">{value}</span>
        {unit && <span className="metric-unit">{unit}</span>}
      </div>

      {(badge || secondaryText) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, flexWrap: 'wrap', gap: 6 }}>
          {secondaryText && <p className="metric-footer">{secondaryText}</p>}
          {badge && <StatusBadge type={badgeType} label={badge} />}
        </div>
      )}
    </div>
  );
}
