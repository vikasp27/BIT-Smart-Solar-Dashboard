import React from 'react';
import { Sun, Thermometer, Zap } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatVoltage, formatTemperature } from '../../utils/formatters';

export default function PanelCard({
  panelNumber = 1,
  title = 'Solar Panel 1',
  voltage = null,
  temperature = null,
  voltageStatus = null,
  voltageStatusType = 'neutral',
  temperatureStatus = null,
  temperatureStatusType = 'neutral',
  isCalculatedVoltage = false
}) {
  const v = formatVoltage(voltage);
  const t = formatTemperature(temperature);

  return (
    <div className="card card-elevated" style={{ gap: 'var(--space-4)' }}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <div className="card-title-group">
          <div className="metric-icon-box blue" style={{ width: 28, height: 28 }}>
            <Sun size={16} />
          </div>
          <div>
            <h3 className="card-title">{title}</h3>
            <span className="card-subtitle">
              {isCalculatedVoltage
                ? 'Panel 2 Voltage calculated by ESP32 (V_Total - V_Panel1)'
                : 'Directly measured via ESP32 ADC & voltage divider'}
            </span>
          </div>
        </div>
        <StatusBadge
          type={voltageStatusType}
          label={voltageStatus || (voltage !== null && voltage >= 0 ? 'Active' : 'Unavailable')}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
        {/* Voltage Tile */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-standard)',
          borderRadius: 8,
          padding: '12px 14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Panel Voltage</span>
            <Zap size={14} color="#38BDF8" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>
              {v.value}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{v.unit}</span>
          </div>
          {isCalculatedVoltage && (
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>*Derived from total series ADC</span>
          )}
        </div>

        {/* Temperature Tile */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-standard)',
          borderRadius: 8,
          padding: '12px 14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>DS18B20 Temp</span>
            <Thermometer size={14} color="#4ADE80" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>
              {t.value}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t.unit}</span>
          </div>
          {temperatureStatus && (
            <div style={{ marginTop: 2 }}>
              <StatusBadge type={temperatureStatusType} label={temperatureStatus} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
