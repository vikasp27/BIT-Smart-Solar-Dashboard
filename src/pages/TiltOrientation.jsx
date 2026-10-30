import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Compass, Move, AlertTriangle, CheckCircle2, Info, Activity } from 'lucide-react';
import MetricCard from '../components/cards/MetricCard';
import TiltChart from '../components/charts/TiltChart';
import StatusBadge from '../components/common/StatusBadge';
import AlertBanner from '../components/alerts/AlertBanner';
import LoadingState from '../components/common/LoadingState';
import {
  formatAcceleration,
  formatDeviation,
  isAvailable
} from '../utils/formatters';

export default function TiltOrientation() {
  const { liveData, liveLoading, history } = useOutletContext();
  const [chartMode, setChartMode] = useState('deviation'); // 'deviation' | 'acceleration'

  if (liveLoading && !liveData) {
    return <LoadingState message="Loading ADXL345 accelerometer telemetry..." />;
  }

  const ax = liveData?.tilt?.accelerationX;
  const ay = liveData?.tilt?.accelerationY;
  const az = liveData?.tilt?.accelerationZ;
  const dev = liveData?.tilt?.deviationDegrees;
  const trackerStatus = liveData?.tilt?.trackerStatus || 'UNKNOWN';

  const fAx = formatAcceleration(ax);
  const fAy = formatAcceleration(ay);
  const fAz = formatAcceleration(az);
  const fDev = formatDeviation(dev);

  const getTrackerStatusType = () => {
    switch (trackerStatus) {
      case 'NORMAL':
        return 'normal';
      case 'WARNING':
        return 'warning';
      case 'CRITICAL':
        return 'critical';
      default:
        return 'neutral';
    }
  };

  // 2D Tilt Offset calculation (mapped into a circle of radius 60px)
  const maxDev = 25; // degrees for max indicator displacement
  const devNum = isAvailable(dev) ? dev : 0;
  const clampDev = Math.min(maxDev, Math.max(0, devNum));
  const normalizedRadius = (clampDev / maxDev) * 50; // px displacement from center

  // Derive angle from Ax and Ay
  const angleRad = (isAvailable(ax) && isAvailable(ay)) ? Math.atan2(ay, ax) : 0;
  const indicatorX = normalizedRadius * Math.cos(angleRad);
  const indicatorY = normalizedRadius * Math.sin(angleRad);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page Header */}
      <div>
        <h1 className="page-title">Tilt & Orientation</h1>
        <p className="page-subtitle">Inspect ADXL345 acceleration readings and monitor orientation deviation.</p>
      </div>

      {/* Hardware Scope Disclaimer */}
      <div style={{
        backgroundColor: 'var(--bg-card-elevated)',
        border: '1px solid var(--border-standard)',
        borderRadius: 8,
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        fontSize: 12,
        color: 'var(--text-muted)'
      }}>
        <Info size={16} color="#38BDF8" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: 'var(--text-primary)' }}>Hardware Configuration Note:</strong>
          <p style={{ marginTop: 2 }}>
            This platform uses an ADXL345 3-axis digital accelerometer to measure panel tilt deviation relative to a calibrated resting vector. This setup monitors physical alignment and movement; it does not feature motorized automatic solar tracking.
          </p>
        </div>
      </div>

      {/* 9.1 Current Orientation KPI Cards */}
      <section className="kpi-grid-4">
        <MetricCard
          icon={Compass}
          label="Tilt Deviation"
          value={fDev.value}
          unit={fDev.unit}
          accent={trackerStatus === 'CRITICAL' ? 'red' : trackerStatus === 'WARNING' ? 'amber' : 'green'}
          secondaryText="Angular deviation from calibrated reference"
          badge={trackerStatus}
          badgeType={getTrackerStatusType()}
        />
        <MetricCard
          icon={Move}
          label="Acceleration X"
          value={fAx.value}
          unit={fAx.unit}
          accent="blue"
          secondaryText="Lateral axis acceleration"
        />
        <MetricCard
          icon={Move}
          label="Acceleration Y"
          value={fAy.value}
          unit={fAy.unit}
          accent="blue"
          secondaryText="Longitudinal axis acceleration"
        />
        <MetricCard
          icon={Move}
          label="Acceleration Z"
          value={fAz.value}
          unit={fAz.unit}
          accent="amber"
          secondaryText="Vertical normal acceleration (gravity component)"
        />
      </section>

      {/* 9.2 Orientation Visualization & 9.3 Status Details */}
      <section className="grid-two-col">
        {/* Visual Tilt Gauge */}
        <div className="card" style={{ alignItems: 'center', textAlign: 'center' }}>
          <div className="card-header" style={{ width: '100%' }}>
            <div className="card-title-group">
              <Compass size={18} color="#38BDF8" />
              <h3 className="card-title">2D Orientation Gauge</h3>
            </div>
            <StatusBadge type={getTrackerStatusType()} label={trackerStatus} />
          </div>

          <div style={{
            position: 'relative',
            width: 180,
            height: 180,
            borderRadius: '50%',
            border: '2px dashed var(--border-standard)',
            backgroundColor: 'var(--bg-secondary)',
            margin: '20px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Warning threshold circle (5 deg) */}
            <div style={{
              position: 'absolute',
              width: 70,
              height: 70,
              borderRadius: '50%',
              border: '1px solid var(--warning-amber-border)',
              backgroundColor: 'rgba(251, 191, 36, 0.04)'
            }} title="Warning threshold: 5°" />

            {/* Critical threshold circle (10 deg) */}
            <div style={{
              position: 'absolute',
              width: 120,
              height: 120,
              borderRadius: '50%',
              border: '1px solid var(--critical-red-border)',
              backgroundColor: 'rgba(248, 113, 113, 0.04)'
            }} title="Critical threshold: 10°" />

            {/* Crosshairs */}
            <div style={{ position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'var(--border-subtle)' }} />
            <div style={{ position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'var(--border-subtle)' }} />

            {/* Position indicator dot */}
            <div style={{
              position: 'absolute',
              width: 16,
              height: 16,
              borderRadius: '50%',
              backgroundColor: trackerStatus === 'CRITICAL' ? '#F87171' : trackerStatus === 'WARNING' ? '#FBBF24' : '#22C55E',
              border: '2px solid #FFFFFF',
              boxShadow: '0 0 10px rgba(0,0,0,0.5)',
              transform: `translate(${indicatorX}px, ${indicatorY}px)`,
              transition: 'transform 0.4s ease-out'
            }} />
          </div>

          <div style={{ display: 'flex', gap: 16, fontSize: 11.5, color: 'var(--text-muted)' }}>
            <span>Inner ring: Warning (5°)</span>
            <span>Outer ring: Critical (10°)</span>
          </div>
        </div>

        {/* Status Explanation Card */}
        <div className="card" style={{ gap: 'var(--space-3)' }}>
          <div className="card-header">
            <div className="card-title-group">
              <Activity size={18} color="#22C55E" />
              <h3 className="card-title">Firmware Tilt Evaluation</h3>
            </div>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>ESP32 Firmware Logic</span>
          </div>

          {trackerStatus === 'CRITICAL' ? (
            <AlertBanner
              title="Critical Tilt Displacement"
              description="Panel deviation exceeds 10.0° threshold for ≥3 seconds. ESP32 activates buzzer warning cycle. Inspect physical panel mounting."
              severity="critical"
              source="ESP32 ADXL345"
            />
          ) : trackerStatus === 'WARNING' ? (
            <AlertBanner
              title="Orientation Warning"
              description="Panel deviation is between 5.0° and 10.0°. Panel has shifted slightly from calibrated zero position."
              severity="warning"
              source="ESP32 ADXL345"
            />
          ) : (
            <AlertBanner
              title="Orientation Normal"
              description="Panel is properly aligned within safe angular boundaries (<5.0° deviation from baseline reference)."
              severity="normal"
              source="ESP32 ADXL345"
            />
          )}

          <div style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-standard)',
            borderRadius: 8,
            padding: '12px 14px',
            fontSize: 12,
            color: 'var(--text-muted)',
            lineHeight: 1.45,
            marginTop: 'auto'
          }}>
            <p><strong>Vector Formulation:</strong></p>
            <p style={{ marginTop: 2 }}>
              Tilt angle is computed on the microcontroller as the arc-cosine of the normalized dot product between the live acceleration vector [Ax, Ay, Az] and the baseline calibration reference vector [RefX, RefY, RefZ].
            </p>
          </div>
        </div>
      </section>

      {/* 9.4 Tilt History Chart */}
      <section className="chart-card">
        <div className="chart-header">
          <div className="chart-title-area">
            <h3 className="chart-title">Historical Tilt Measurements</h3>
            <span className="chart-subtitle">Recorded ADXL345 deviation and acceleration telemetry</span>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${chartMode === 'deviation' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setChartMode('deviation')}
            >
              Tilt Deviation (°)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${chartMode === 'acceleration' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setChartMode('acceleration')}
            >
              Acceleration (m/s²)
            </button>
          </div>
        </div>

        <TiltChart records={history?.chartRecords || []} height={340} mode={chartMode} />
      </section>
    </div>
  );
}
