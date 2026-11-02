import React from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Cpu,
  Wifi,
  Database,
  Clock,
  Radio,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  HelpCircle,
  Zap,
  ZapOff
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import MetricCard from '../components/cards/MetricCard';
import LoadingState from '../components/common/LoadingState';
import {
  formatUptime,
  formatRssi,
  formatTimestamp,
  formatTimeShort,
  formatVoltage,
  formatTemperature,
  formatHumidity,
  formatAdc,
  formatDeviation,
  formatCurrent,
  formatPower,
  isAvailable
} from '../utils/formatters';

export default function SystemStatus() {
  const {
    liveData,
    liveLoading,
    liveError,
    firebaseConnected,
    isDeviceActuallyOnline,
    deviceReportedOnline,
    lastUpdated,
    timeSinceLastUpdate,
    isFresh,
    retryLive,
    history
  } = useOutletContext();

  if (liveLoading && !liveData) {
    return <LoadingState message="Connecting to diagnostics and system health subsystem..." />;
  }

  const dev = liveData?.device;
  const avail = liveData?.availability;

  const isCurrentPowerAvailable = Boolean(avail?.currentPowerAvailable);
  const currA = liveData?.electrical?.current_A;
  const currMA = liveData?.electrical?.current_mA;
  const powW = liveData?.electrical?.power_W;
  const powMW = liveData?.electrical?.power_mW;

  const fCurrent = formatCurrent(currA, currMA, isCurrentPowerAvailable);
  const fPower = formatPower(powW, powMW, isCurrentPowerAvailable);
  const hasLiveElectrical = isCurrentPowerAvailable && fCurrent.value !== 'Unavailable' && fPower.value !== 'Unavailable';

  // Sensor diagnostic rows
  const sensors = [
    {
      name: 'DS18B20 Temperature #1',
      pin: 'GPIO 16',
      latestValue: formatTemperature(liveData?.temperature?.panel1C).full,
      diagnosticState: isAvailable(liveData?.temperature?.panel1C) && liveData.temperature.panel1C > -50
        ? 'Reporting'
        : 'Disconnected / Error',
      diagnosticType: isAvailable(liveData?.temperature?.panel1C) && liveData.temperature.panel1C > -50
        ? 'normal'
        : 'critical'
    },
    {
      name: 'DS18B20 Temperature #2',
      pin: 'GPIO 17',
      latestValue: formatTemperature(liveData?.temperature?.panel2C).full,
      diagnosticState: isAvailable(liveData?.temperature?.panel2C) && liveData.temperature.panel2C > -50
        ? 'Reporting'
        : 'Disconnected / Error',
      diagnosticType: isAvailable(liveData?.temperature?.panel2C) && liveData.temperature.panel2C > -50
        ? 'normal'
        : 'critical'
    },
    {
      name: 'DHT11 Ambient (Temp/Humidity)',
      pin: 'GPIO 4',
      latestValue: `${formatTemperature(liveData?.temperature?.ambientC).full} | ${formatHumidity(liveData?.environment?.humidityRH).full}`,
      diagnosticState: isAvailable(liveData?.temperature?.ambientC) && liveData.temperature.ambientC > -50
        ? 'Reporting'
        : 'Disconnected / Error',
      diagnosticType: isAvailable(liveData?.temperature?.ambientC) && liveData.temperature.ambientC > -50
        ? 'normal'
        : 'critical'
    },
    {
      name: 'LDR 1 Light Sensor',
      pin: 'GPIO 32',
      latestValue: `${formatAdc(liveData?.light?.ldr1Adc).full} ADC`,
      diagnosticState: isAvailable(liveData?.light?.ldr1Adc) ? 'Reporting' : 'Not directly reported',
      diagnosticType: isAvailable(liveData?.light?.ldr1Adc) ? 'normal' : 'neutral'
    },
    {
      name: 'LDR 2 Light Sensor',
      pin: 'GPIO 33',
      latestValue: `${formatAdc(liveData?.light?.ldr2Adc).full} ADC`,
      diagnosticState: isAvailable(liveData?.light?.ldr2Adc) ? 'Reporting' : 'Not directly reported',
      diagnosticType: isAvailable(liveData?.light?.ldr2Adc) ? 'normal' : 'neutral'
    },
    {
      name: 'Panel Voltage Measurements',
      pin: 'GPIO 34 & 35',
      latestValue: `P1: ${formatVoltage(liveData?.voltage?.panel1V).full} | Tot: ${formatVoltage(liveData?.voltage?.totalV).full}`,
      diagnosticState: isAvailable(liveData?.voltage?.totalV) && liveData.voltage.totalV >= 0
        ? 'Calibrated Range'
        : 'Outside Calibrated ADC',
      diagnosticType: isAvailable(liveData?.voltage?.totalV) && liveData.voltage.totalV >= 0
        ? 'normal'
        : 'warning'
    },
    {
      name: 'ADXL345 Accelerometer',
      pin: 'I2C (GPIO 21, 22)',
      latestValue: `Dev: ${formatDeviation(liveData?.tilt?.deviationDegrees).full} (${liveData?.tilt?.trackerStatus || 'N/A'})`,
      diagnosticState: liveData?.tilt?.trackerStatus === 'SENSOR_ERROR' ? 'Sensor Error' : 'Reporting',
      diagnosticType: liveData?.tilt?.trackerStatus === 'SENSOR_ERROR' ? 'critical' : 'normal'
    },
    {
      name: 'Limit Switch 1 (Physical Tamper)',
      pin: 'GPIO 18',
      latestValue: liveData?.security?.limitSwitch1Open ? 'OPEN (High)' : 'CLOSED (Low)',
      diagnosticState: liveData?.security?.limitSwitch1Open !== undefined ? 'Active Pull-up' : 'Not directly reported',
      diagnosticType: 'normal'
    },
    {
      name: 'Limit Switch 2 (Physical Tamper)',
      pin: 'GPIO 19',
      latestValue: liveData?.security?.limitSwitch2Open ? 'OPEN (High)' : 'CLOSED (Low)',
      diagnosticState: liveData?.security?.limitSwitch2Open !== undefined ? 'Active Pull-up' : 'Not directly reported',
      diagnosticType: 'normal'
    },
    {
      name: 'INA219 DC Current & Power Sensor',
      pin: 'I2C (GPIO 21, 22)',
      latestValue: hasLiveElectrical
        ? `${fCurrent.full} (${fCurrent.subValue}) | ${fPower.full}`
        : 'Unavailable',
      diagnosticState: hasLiveElectrical ? 'Reporting' : 'Unavailable',
      diagnosticType: hasLiveElectrical ? 'normal' : 'neutral'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page Header */}
      <div>
        <h1 className="page-title">System Status</h1>
        <p className="page-subtitle">Inspect device connectivity, data availability, and monitoring-system health.</p>
      </div>

      {/* 11.1 Device Connection Card */}
      <section className="card card-elevated">
        <div className="card-header">
          <div className="card-title-group">
            <Cpu size={18} color="#38BDF8" />
            <h3 className="card-title">ESP32 Device Connectivity</h3>
          </div>
          <StatusBadge
            type={isDeviceActuallyOnline ? 'normal' : 'critical'}
            label={isDeviceActuallyOnline ? 'Device Online' : 'Device Offline / Stale'}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-3)' }}>
          <div style={{ padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Microcontroller Uptime</span>
            <div className="font-mono" style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
              {formatUptime(dev?.uptimeSeconds)}
            </div>
            <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Elapsed time since ESP32 boot</span>
          </div>

          <div style={{ padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Wi-Fi RSSI Signal</span>
            <div className="font-mono" style={{ fontSize: 18, fontWeight: 700, color: '#38BDF8', marginTop: 4 }}>
              {formatRssi(dev?.wifiRssiDbm).full}
            </div>
            <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Local 2.4 GHz station link</span>
          </div>

          <div style={{ padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Firmware Reported Status</span>
            <div className="font-mono" style={{ fontSize: 16, fontWeight: 700, color: '#22C55E', marginTop: 4 }}>
              {dev?.firebaseStatus || 'UNKNOWN'}
            </div>
            <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>ESP32 FirebaseClient async state</span>
          </div>

          <div style={{ padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Last Successful Read</span>
            <div className="font-mono" style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
              {lastUpdated ? formatTimeShort(lastUpdated) : 'N/A'}
            </div>
            <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
              {timeSinceLastUpdate !== null ? `${timeSinceLastUpdate}s ago` : 'Awaiting packet'}
            </span>
          </div>
        </div>
      </section>

      {/* 11.3 Current and Power Availability (INA219 Live / Unavailable Status) */}
      <section className="card" style={{ borderColor: 'var(--info-blue-border)' }}>
        <div className="card-header">
          <div className="card-title-group">
            {hasLiveElectrical ? <Zap size={18} color="#38BDF8" /> : <ZapOff size={18} color="#38BDF8" />}
            <h3 className="card-title">Electrical Power & Current Availability</h3>
          </div>
          <StatusBadge
            type={hasLiveElectrical ? 'normal' : 'neutral'}
            label={hasLiveElectrical ? 'INA219 Connected & Active' : 'INA219 Unavailable'}
          />
        </div>

        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-standard)',
          borderRadius: 8,
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div style={{ padding: 12, background: 'var(--bg-card)', borderRadius: 6, border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Current Measurement</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                <span className="tabular-nums font-mono" style={{ fontSize: 18, fontWeight: 700, color: fCurrent.value !== 'Unavailable' ? '#38BDF8' : 'var(--neutral-gray)' }}>
                  {fCurrent.value !== 'Unavailable' ? `${fCurrent.value} ${fCurrent.unit}` : 'Unavailable'}
                </span>
                {fCurrent.subValue && (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({fCurrent.subValue})</span>
                )}
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginTop: 4 }}>
                Firebase: /BIT_Solar/current/electrical/current_A
              </span>
            </div>
            <div style={{ padding: 12, background: 'var(--bg-card)', borderRadius: 6, border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Power Output (Wattage)</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                <span className="tabular-nums font-mono" style={{ fontSize: 18, fontWeight: 700, color: fPower.value !== 'Unavailable' ? '#FBBF24' : 'var(--neutral-gray)' }}>
                  {fPower.value !== 'Unavailable' ? `${fPower.value} ${fPower.unit}` : 'Unavailable'}
                </span>
                {fPower.subValue && (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({fPower.subValue})</span>
                )}
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginTop: 4 }}>
                Firebase: /BIT_Solar/current/electrical/power_W
              </span>
            </div>
          </div>

          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.45, marginTop: 4 }}>
            <strong>Device Note: </strong>
            {avail?.currentPowerNote || (hasLiveElectrical ? 'INA219 sensor active and streaming' : 'INA219 not connected or reporting')}.
            {hasLiveElectrical
              ? ' Live electrical telemetry streams directly from /BIT_Solar/current/electrical. Bus voltage is excluded from display.'
              : ' In compliance with project guidelines, electrical power is not calculated or guessed from voltage alone, and no fabricated current figures are presented.'}
          </p>
        </div>
      </section>

      {/* 11.2 Sensor Availability Table */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <CheckCircle2 size={18} color="#22C55E" />
            <h3 className="card-title">Hardware Sensor Health & Telemetry Availability</h3>
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Transparent reporting based on live payload inspection</span>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sensor / Subsystem</th>
                <th>Microcontroller Pin</th>
                <th>Latest Reported Value</th>
                <th>Diagnostic State</th>
              </tr>
            </thead>
            <tbody>
              {sensors.map((s, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td className="font-mono" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{s.pin}</td>
                  <td className="font-mono">{s.latestValue}</td>
                  <td>
                    <StatusBadge type={s.diagnosticType} label={s.diagnosticState} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 11.4 Data Freshness & 11.5 Diagnostics Panel */}
      <section className="grid-two-col">
        {/* Data Freshness Breakdown */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <Clock size={18} color="#FBBF24" />
              <h3 className="card-title">Data Freshness Triangulation</h3>
            </div>
            <StatusBadge type={isFresh ? 'normal' : 'warning'} label={isFresh ? 'Live (<60s)' : 'Stale (>60s)'} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ color: 'var(--text-secondary)' }}>1. Device-Reported State:</span>
              <span style={{ fontWeight: 600, color: dev?.online ? 'var(--solar-green-light)' : 'var(--critical-red)' }}>
                {dev?.online ? 'Reported Online by ESP32' : 'Reported Offline'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ color: 'var(--text-secondary)' }}>2. Firebase RTDB Socket:</span>
              <span style={{ fontWeight: 600, color: firebaseConnected ? 'var(--solar-green-light)' : 'var(--critical-red)' }}>
                {firebaseConnected ? 'Active WebSocket (.info/connected)' : 'No Socket Connection'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ color: 'var(--text-secondary)' }}>3. Dashboard Packet Age:</span>
              <span className="font-mono" style={{ fontWeight: 600, color: isFresh ? 'var(--solar-green-light)' : 'var(--warning-amber)' }}>
                {timeSinceLastUpdate !== null ? `${timeSinceLastUpdate} seconds elapsed` : 'Awaiting data'}
              </span>
            </div>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
            *The dashboard independently validates payload arrival time against the 60-second freshness threshold. If an ESP32 loses power or Wi-Fi while Firebase holds its last state, the dashboard flags the data as stale.
          </p>
        </div>

        {/* Diagnostics & Connection Recovery Panel */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <Database size={18} color="#38BDF8" />
              <h3 className="card-title">Firebase RTDB Diagnostics</h3>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={retryLive}
            >
              <RefreshCw size={13} />
              <span>Retry / Reconnect</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Database Path (Live):</span>
              <span className="font-mono" style={{ color: 'var(--text-primary)' }}>/BIT_Solar/current</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Database Path (History):</span>
              <span className="font-mono" style={{ color: 'var(--text-primary)' }}>/BIT_Solar/history</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>History Records Loaded:</span>
              <span className="font-mono" style={{ color: 'var(--text-primary)' }}>{history?.records?.length ?? 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Last Read Status:</span>
              <span style={{ color: liveError ? 'var(--critical-red)' : 'var(--solar-green-light)' }}>
                {liveError ? 'Read Error' : 'Success'}
              </span>
            </div>
            {liveError && (
              <div style={{ padding: '8px 10px', background: 'var(--critical-red-bg)', border: '1px solid var(--critical-red-border)', borderRadius: 6, color: 'var(--critical-red)', fontSize: 11.5 }}>
                {liveError.message}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
