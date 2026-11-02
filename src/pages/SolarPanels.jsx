import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { PanelsTopLeft, Sun, Zap, Thermometer, AlertCircle, Info, Settings2, Activity } from 'lucide-react';
import PanelCard from '../components/cards/PanelCard';
import MetricCard from '../components/cards/MetricCard';
import VoltageChart from '../components/charts/VoltageChart';
import StatusBadge from '../components/common/StatusBadge';
import AlertBanner from '../components/alerts/AlertBanner';
import LoadingState from '../components/common/LoadingState';
import { formatVoltage, formatTemperature, formatCurrent, formatPower, isAvailable } from '../utils/formatters';

const DEFAULT_LOW_VOLTAGE = Number(import.meta.env.VITE_LOW_VOLTAGE_THRESHOLD_V) || 2.0;

export default function SolarPanels() {
  const { liveData, liveLoading, history } = useOutletContext();
  const [lowVoltageThreshold, setLowVoltageThreshold] = useState(DEFAULT_LOW_VOLTAGE);
  const [showConfig, setShowConfig] = useState(false);

  if (liveLoading && !liveData) {
    return <LoadingState message="Loading panel voltage and temperature data..." />;
  }

  const p1V = liveData?.voltage?.panel1V;
  const p2V = liveData?.voltage?.panel2V;
  const totV = liveData?.voltage?.totalV;

  const p1T = liveData?.temperature?.panel1C;
  const p2T = liveData?.temperature?.panel2C;

  const isCurrentPowerAvailable = Boolean(liveData?.availability?.currentPowerAvailable);
  const currA = liveData?.electrical?.current_A;
  const currMA = liveData?.electrical?.current_mA;
  const powW = liveData?.electrical?.power_W;
  const powMW = liveData?.electrical?.power_mW;

  const fCurrent = formatCurrent(currA, currMA, isCurrentPowerAvailable);
  const fPower = formatPower(powW, powMW, isCurrentPowerAvailable);
  const hasLiveElectrical = isCurrentPowerAvailable && fCurrent.value !== 'Unavailable';

  // Differences
  const hasBothVoltages = isAvailable(p1V) && isAvailable(p2V) && p1V >= 0 && p2V >= 0;
  const voltageDiff = hasBothVoltages ? Math.abs(p1V - p2V).toFixed(3) : 'N/A';

  const hasBothTemps = isAvailable(p1T) && isAvailable(p2T) && p1T > -50 && p2T > -50;
  const tempDiff = hasBothTemps ? Math.abs(p1T - p2T).toFixed(1) : 'N/A';

  // Low voltage analysis (Dashboard estimate)
  const isP1Low = hasBothVoltages && p1V < lowVoltageThreshold;
  const isP2Low = hasBothVoltages && p2V < lowVoltageThreshold;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="page-title">Solar Panels</h1>
          <p className="page-subtitle">Inspect individual panel voltage, temperature, and comparative readings.</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowConfig(!showConfig)}
        >
          <Settings2 size={14} />
          <span>Threshold Settings</span>
        </button>
      </div>

      {/* Config Drawer/Panel */}
      {showConfig && (
        <div style={{
          backgroundColor: 'var(--bg-card-elevated)',
          border: '1px solid var(--border-standard)',
          borderRadius: 10,
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12
        }}>
          <div>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
              Dashboard Low-Voltage Warning Threshold
            </span>
            <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              Used to flag potential partial shading, wiring resistance, or low illumination on individual panels.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="number"
              step="0.1"
              min="0.5"
              max="10.0"
              value={lowVoltageThreshold}
              onChange={(e) => setLowVoltageThreshold(Number(e.target.value))}
              style={{
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-standard)',
                color: 'var(--text-primary)',
                padding: '4px 10px',
                borderRadius: 6,
                fontSize: 13,
                width: 80
              }}
            />
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>V</span>
          </div>
        </div>
      )}

      {/* 5.1 Panel Overview Cards */}
      <section className="grid-two-col">
        <PanelCard
          panelNumber={1}
          title="Solar Panel 1"
          voltage={p1V}
          temperature={p1T}
          voltageStatus={isP1Low ? `Low (<${lowVoltageThreshold}V)` : 'Normal'}
          voltageStatusType={isP1Low ? 'warning' : 'normal'}
          temperatureStatus={liveData?.temperature?.status || 'Normal'}
          temperatureStatusType="normal"
          isCalculatedVoltage={false}
        />
        <PanelCard
          panelNumber={2}
          title="Solar Panel 2"
          voltage={p2V}
          temperature={p2T}
          voltageStatus={isP2Low ? `Low (<${lowVoltageThreshold}V)` : 'Normal'}
          voltageStatusType={isP2Low ? 'warning' : 'normal'}
          temperatureStatus={liveData?.temperature?.status || 'Normal'}
          temperatureStatusType="normal"
          isCalculatedVoltage={true}
        />
      </section>

      {/* 5.3 Comparative Metrics Card */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <PanelsTopLeft size={18} color="#38BDF8" />
            <h3 className="card-title">Inter-Panel Differential Analysis</h3>
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>*Calculated from live sensor readings</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
          <div style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Panel 1 vs Panel 2 Voltage</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
              <span className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, color: '#38BDF8' }}>
                {voltageDiff}
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>V diff</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              {hasBothVoltages && Math.abs(p1V - p2V) > 1.0
                ? 'Substantial difference: possible shading or panel mismatch'
                : 'Balanced voltage output across both panels'}
            </p>
          </div>

          <div style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>DS18B20 Temperature Differential</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
              <span className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, color: '#4ADE80' }}>
                {tempDiff}
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>°C diff</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              {hasBothTemps && Math.abs(p1T - p2T) > 5.0
                ? 'Temperature delta > 5°C: inspect localized heat dissipation'
                : 'Uniform surface temperature between panels'}
            </p>
          </div>

          <div style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total Series Sum</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
              <span className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, color: '#FBBF24' }}>
                {formatVoltage(totV).value}
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>V</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              Measured via calibrated voltage divider on GPIO 35
            </p>
          </div>
        </div>
      </section>

      {/* 5.4 Live Electrical Current & Power (INA219) */}
      <section className="kpi-grid-2">
        <MetricCard
          icon={Activity}
          label="Current (INA219)"
          value={fCurrent.value}
          unit={fCurrent.value !== 'Unavailable' ? fCurrent.unit : ''}
          accent="blue"
          secondaryText={fCurrent.subValue ? `Equivalent to ${fCurrent.subValue}` : (hasLiveElectrical ? 'Measured DC current' : 'Current reading unavailable')}
          badge={hasLiveElectrical ? 'Live Reading' : 'Unavailable'}
          badgeType={hasLiveElectrical ? 'normal' : 'neutral'}
        />
        <MetricCard
          icon={Zap}
          label="Power Output"
          value={fPower.value}
          unit={fPower.value !== 'Unavailable' ? fPower.unit : ''}
          accent="amber"
          secondaryText={fPower.subValue ? `Equivalent to ${fPower.subValue}` : (hasLiveElectrical ? 'Live solar power' : 'Power reading unavailable')}
          badge={hasLiveElectrical ? 'Live Reading' : 'Unavailable'}
          badgeType={hasLiveElectrical ? 'normal' : 'neutral'}
        />
      </section>

      {/* 5.2 Voltage Comparison Chart */}
      <section className="chart-card">
        <div className="chart-header">
          <div className="chart-title-area">
            <h3 className="chart-title">Historical Voltage Comparison</h3>
            <span className="chart-subtitle">Panel 1, Panel 2, and Total series voltage records from /BIT_Solar/history</span>
          </div>
        </div>
        <VoltageChart records={history?.chartRecords || []} height={340} />
      </section>

      {/* 5.4 Low-Voltage & Hardware Notes */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {(isP1Low || isP2Low) && (
          <AlertBanner
            title="Dashboard Performance Notice: Low Voltage Detected"
            description={`Panel output fell below the configurable threshold (${lowVoltageThreshold}V). Potential causes include low solar irradiance, transient shading, soiling, or measurement conditions. Not a confirmed physical fault.`}
            severity="warning"
            source="Dashboard estimate"
          />
        )}

        <div style={{
          backgroundColor: 'var(--bg-secondary)',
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
            <strong style={{ color: 'var(--text-primary)' }}>Electrical Measurement Transparency:</strong>
            <p style={{ marginTop: 2 }}>
              {hasLiveElectrical
                ? 'Live DC current and power are measured via the INA219 sensor on the solar bus (/BIT_Solar/current/electrical). Bus voltage is excluded from display.'
                : 'If the INA219 current sensor is disconnected or unavailable, current and power display as "Unavailable". In compliance with project guidelines, no fabricated current figures or inferred power values are shown.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
