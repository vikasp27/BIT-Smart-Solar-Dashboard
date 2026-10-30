import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Thermometer, Droplets, CloudSun, MapPin, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import MetricCard from '../components/cards/MetricCard';
import DualEnvironmentChart from '../components/charts/DualEnvironmentChart';
import AlertBanner from '../components/alerts/AlertBanner';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import { formatTemperature, formatHumidity } from '../utils/formatters';

export default function Environment() {
  const { liveData, liveLoading, history } = useOutletContext();

  if (liveLoading && !liveData) {
    return <LoadingState message="Loading environmental metrics..." />;
  }

  const ambT = formatTemperature(liveData?.temperature?.ambientC);
  const hum = formatHumidity(liveData?.environment?.humidityRH);
  const envAlert = liveData?.alerts?.environment;

  const getAlertSeverity = () => {
    if (!envAlert) return 'neutral';
    const low = envAlert.toLowerCase();
    if (low.includes('no dust') || low.includes('baseline')) return 'normal';
    if (low.includes('rain') || low.includes('dust') || low.includes('shading')) return 'warning';
    return 'neutral';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page Header */}
      <div>
        <h1 className="page-title">Environment</h1>
        <p className="page-subtitle">Monitor ambient conditions and possible environmental effects on panel performance.</p>
      </div>

      {/* 7.1 Environmental KPI Cards (3 Cards) */}
      <section className="kpi-grid-3">
        <MetricCard
          icon={Thermometer}
          label="Ambient Temperature"
          value={ambT.value}
          unit={ambT.unit}
          accent="amber"
          secondaryText="Measured by on-board DHT11 sensor"
        />
        <MetricCard
          icon={Droplets}
          label="Relative Humidity"
          value={hum.value}
          unit={hum.unit}
          accent="blue"
          secondaryText="Relative atmospheric humidity from DHT11"
        />
        <MetricCard
          icon={CloudSun}
          label="Environmental Condition"
          value={envAlert ? 'Active' : 'N/A'}
          unit=""
          accent="green"
          secondaryText="ESP32 multi-sensor heuristic evaluation"
          badge={envAlert ? 'Monitored' : 'No Data'}
          badgeType={getAlertSeverity()}
        />
      </section>

      {/* 7.3 Environmental Alert Panel */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <CloudSun size={18} color="#38BDF8" />
            <h3 className="card-title">Environmental Heuristic Alert Evaluation</h3>
          </div>
          <StatusBadge type={getAlertSeverity()} label={envAlert ? 'Device Reported' : 'Alert Unavailable'} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {envAlert ? (
            <AlertBanner
              title="ESP32 Combined Environmental State"
              description={envAlert}
              severity={getAlertSeverity()}
              source="ESP32 Firmware"
            />
          ) : (
            <div style={{ padding: '14px 16px', background: 'var(--neutral-bg)', borderRadius: 8, fontSize: 12.5, color: 'var(--text-secondary)' }}>
              No environmental alert reported yet. Ensure the ESP32 is powered and has initialized the clean-panel baseline.
            </div>
          )}

          <div style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-standard)',
            borderRadius: 8,
            padding: '12px 16px',
            fontSize: 12,
            color: 'var(--text-muted)',
            lineHeight: 1.5
          }}>
            <strong style={{ color: 'var(--text-primary)' }}>Heuristic Logic Reference:</strong>
            <ul style={{ paddingLeft: 18, marginTop: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li>
                <strong>Possible Dust Accumulation:</strong> Flagged when panel output stays ≥20% below clean baseline during bright conditions with no rain indicators. Cannot definitively distinguish dust from hardware aging.
              </li>
              <li>
                <strong>Possible Rainy Conditions:</strong> Flagged when humidity ≥85% coincides with sudden LDR light drop (≥500 ADC). The DHT11 cannot confirm actual rain.
              </li>
              <li>
                <strong>Possible Shading:</strong> Flagged when LDR 1 and LDR 2 differ by ≥900 ADC.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 7.2 Temperature & Humidity History Chart (Dual Axis) */}
      <section className="chart-card">
        <div className="chart-header">
          <div className="chart-title-area">
            <h3 className="chart-title">Ambient Temperature & Humidity History</h3>
            <span className="chart-subtitle">Dual-axis timeline: Ambient Temperature (°C) on left axis, Relative Humidity (% RH) on right axis</span>
          </div>
        </div>
        <DualEnvironmentChart records={history?.chartRecords || []} height={340} />
      </section>

      {/* 7.4 Local Weather Context */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <MapPin size={18} color="#22C55E" />
            <div>
              <h3 className="card-title">Local Weather Context</h3>
              <span className="card-subtitle">Sathyamangalam, Tamil Nadu, India (Bannari Amman Institute of Technology)</span>
            </div>
          </div>
          <StatusBadge type="neutral" label="Weather API Not Configured" />
        </div>

        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-standard)',
          borderRadius: 8,
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Info size={16} color="#38BDF8" />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
              Weather integration not configured
            </span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.45 }}>
            An external weather API key is not currently configured in the environment variables. Consistent with non-negotiable project rules, external weather forecasts and simulated rain probabilities are not fabricated. All ambient telemetry displayed above originates directly from the on-board DHT11 hardware.
          </p>
        </div>
      </section>
    </div>
  );
}
