import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Sun, CloudSun, AlertTriangle, Info, Eye } from 'lucide-react';
import MetricCard from '../components/cards/MetricCard';
import LightChart from '../components/charts/LightChart';
import AlertBanner from '../components/alerts/AlertBanner';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import { formatAdc, isAvailable } from '../utils/formatters';

const SHADE_DIFF_THRESHOLD = 900; // Aligns with ESP32 LDR_SHADE_DIFFERENCE_ADC

export default function LightShading() {
  const { liveData, liveLoading, history } = useOutletContext();

  if (liveLoading && !liveData) {
    return <LoadingState message="Loading light intensity and LDR telemetry..." />;
  }

  const ldr1 = liveData?.light?.ldr1Adc;
  const ldr2 = liveData?.light?.ldr2Adc;
  const fLdr1 = formatAdc(ldr1);
  const fLdr2 = formatAdc(ldr2);

  const hasBothLdrs = isAvailable(ldr1) && isAvailable(ldr2) && ldr1 >= 0 && ldr2 >= 0;
  const ldrDiff = hasBothLdrs ? Math.abs(ldr1 - ldr2) : null;

  // ESP32 environmental alert
  const envAlert = liveData?.alerts?.environment || '';
  const isFirmwareShadingReported = envAlert.toLowerCase().includes('shading');

  // Dashboard shading estimate
  const isEstimatedShading = hasBothLdrs && ldrDiff >= SHADE_DIFF_THRESHOLD;

  // Percent illumination relative to 12-bit max (4095) for visual gauge
  const ldr1Percent = hasBothLdrs ? Math.min(100, Math.round((ldr1 / 4095) * 100)) : 0;
  const ldr2Percent = hasBothLdrs ? Math.min(100, Math.round((ldr2 / 4095) * 100)) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page Header */}
      <div>
        <h1 className="page-title">Light & Shading</h1>
        <p className="page-subtitle">Compare light-sensor readings and review possible shading indicators.</p>
      </div>

      {/* 6.1 LDR Reading Cards */}
      <section className="grid-two-col">
        <MetricCard
          icon={Sun}
          label="LDR 1 Raw ADC"
          value={fLdr1.value}
          unit="ADC"
          accent="amber"
          secondaryText="Illumination sensor corresponding to Panel 1 (GPIO 32)"
          badge="12-bit ADC"
          badgeType="neutral"
        />
        <MetricCard
          icon={Sun}
          label="LDR 2 Raw ADC"
          value={fLdr2.value}
          unit="ADC"
          accent="blue"
          secondaryText="Illumination sensor corresponding to Panel 2 (GPIO 33)"
          badge="12-bit ADC"
          badgeType="neutral"
        />
      </section>

      {/* 6.2 Light Comparison Visualization & Relative Index */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <Eye size={18} color="#FBBF24" />
            <h3 className="card-title">Comparative Illumination Index</h3>
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Raw ADC range: 0 (dark) to 4095 (saturation)</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* LDR 1 Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>LDR 1 (Panel 1)</span>
              <span className="tabular-nums" style={{ color: '#FBBF24', fontWeight: 600 }}>
                {fLdr1.value} ADC ({ldr1Percent}%)
              </span>
            </div>
            <div style={{ height: 12, backgroundColor: 'var(--bg-secondary)', borderRadius: 6, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${ldr1Percent}%`,
                  height: '100%',
                  backgroundColor: '#FBBF24',
                  borderRadius: 6,
                  transition: 'width 0.3s ease'
                }}
              />
            </div>
          </div>

          {/* LDR 2 Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>LDR 2 (Panel 2)</span>
              <span className="tabular-nums" style={{ color: '#38BDF8', fontWeight: 600 }}>
                {fLdr2.value} ADC ({ldr2Percent}%)
              </span>
            </div>
            <div style={{ height: 12, backgroundColor: 'var(--bg-secondary)', borderRadius: 6, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${ldr2Percent}%`,
                  height: '100%',
                  backgroundColor: '#38BDF8',
                  borderRadius: 6,
                  transition: 'width 0.3s ease'
                }}
              />
            </div>
          </div>

          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            *Readings are relative sensor ADC measurements and depend on the resistor-divider circuit and sensor photo-conductive curve. They are not physical lux values.
          </p>
        </div>
      </section>

      {/* 6.3 Shading Indicator Section */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <CloudSun size={18} color="#38BDF8" />
            <h3 className="card-title">Possible Shading</h3>
          </div>
          <StatusBadge
            type={isFirmwareShadingReported || isEstimatedShading ? 'warning' : 'normal'}
            label={isFirmwareShadingReported || isEstimatedShading ? 'Differential Alert' : 'Balanced'}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {isFirmwareShadingReported ? (
            <AlertBanner
              title="ESP32 Reported Shading Alert"
              description={envAlert}
              severity="warning"
              source="ESP32 Heuristic"
            />
          ) : isEstimatedShading ? (
            <AlertBanner
              title="Dashboard Estimate: Disproportionate Illumination"
              description={`LDR difference is ${ldrDiff} ADC (exceeds threshold ${SHADE_DIFF_THRESHOLD}). One panel may be experiencing partial shading, foliage obstruction, or localized glare.`}
              severity="warning"
              source="Dashboard estimate"
            />
          ) : (
            <AlertBanner
              title="No Shading Anomaly"
              description="Both LDR sensors report comparable illumination levels. No uneven shading signature detected."
              severity="normal"
              source="ESP32 & Dashboard"
            />
          )}

          <div style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-standard)',
            borderRadius: 8,
            padding: '12px 14px',
            fontSize: 12,
            color: 'var(--text-muted)',
            lineHeight: 1.45
          }}>
            <strong style={{ color: 'var(--text-primary)' }}>Important Engineering Note:</strong>
            <p style={{ marginTop: 2 }}>
              Unequal sensor readings suggest differing illumination conditions across the two panel positions. However, LDR readings alone cannot definitively confirm physical causes such as bird droppings, cloud shadows, or dust.
            </p>
          </div>
        </div>
      </section>

      {/* 6.4 Light History Chart */}
      <section className="chart-card">
        <div className="chart-header">
          <div className="chart-title-area">
            <h3 className="chart-title">Historical Light Sensor Measurements</h3>
            <span className="chart-subtitle">LDR 1 and LDR 2 raw ADC telemetry recorded over time</span>
          </div>
        </div>
        <LightChart records={history?.chartRecords || []} height={340} />
      </section>
    </div>
  );
}
