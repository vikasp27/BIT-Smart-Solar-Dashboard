import React from 'react';
import { Database } from 'lucide-react';

export default function EmptyState({
  title = 'No Data Available',
  description = 'No sensor records have been reported by the ESP32 to Firebase yet.',
  icon: Icon = Database,
  actionButton = null,
  minHeight = 220
}) {
  return (
    <div className="state-container" style={{ minHeight }}>
      <div className="state-icon">
        <Icon size={22} />
      </div>
      <p className="state-title">{title}</p>
      <p className="state-desc">{description}</p>
      {actionButton && <div style={{ marginTop: 8 }}>{actionButton}</div>}
    </div>
  );
}
