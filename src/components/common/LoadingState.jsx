import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading live telemetry from Firebase...', minHeight = 240 }) {
  return (
    <div className="state-container" style={{ minHeight }}>
      <div className="state-icon">
        <Loader2 size={24} className="spin" color="#38BDF8" />
      </div>
      <p className="state-title">{message}</p>
      <p className="state-desc">Synchronizing with Firebase Realtime Database path /BIT_Solar...</p>
    </div>
  );
}
