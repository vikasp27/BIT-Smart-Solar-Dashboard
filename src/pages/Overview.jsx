import React from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Zap,
  Sun,
  Thermometer,
  Droplets,
  Radio,
  ShieldCheck,
  Compass,
  AlertTriangle,
  Clock,
  ExternalLink,
  Activity
} from 'lucide-react';
import MetricCard from '../components/cards/MetricCard';
import PanelCard from '../components/cards/PanelCard';
import AlertBanner from '../components/alerts/AlertBanner';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import AuthModal from '../components/auth/AuthModal';
import {
  formatVoltage,
  formatTemperature,
  formatHumidity,
  formatAdc,
  formatDeviation,
  formatRssi,
  formatTimestamp,
  formatTimeShort,
  formatCurrent,
  formatPower,
  isAvailable
} from '../utils/formatters';

export default function Overview() {
  const [isAuthOpen, setIsAuthOpen] = React.useState(false);
  const {
    liveData,
    liveLoading,
    liveError,
    firebaseConnected,
    isDeviceActuallyOnline,
    lastUpdated,
    timeSinceLastUpdate,
    isFresh,
    retryLive,
    history
  } = useOutletContext();

  if (liveLoading && !liveData) {
    return <LoadingState message="Connecting to Firebase and fetching current telemetry..." />;
  }

  if (liveError && !liveData) {
    return (
      <>
        <ErrorState
          title="Unable to Load Live Data"
          error={liveError}
          onRetry={retryLive}
          onOpenAuth={() => setIsAuthOpen(true)}
        />
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onAuthSuccess={retryLive}
        />
      </>
    );
  }

  const vTot = formatVoltage(liveData?.voltage?.totalV);
  const vP1 = formatVoltage(liveData?.voltage?.panel1V);
  const vP2 = formatVoltage(liveData?.voltage?.panel2V);
  const tAmb = formatTemperature(liveData?.temperature?.ambientC);
  const hum = formatHumidity(liveData?.environment?.humidityRH);
  const ldr1 = formatAdc(liveData?.light?.ldr1Adc);
  const ldr2 = formatAdc(liveData?.light?.ldr2Adc);
  const rssi = formatRssi(liveData?.device?.wifiRssiDbm);
  const tDev = formatDeviation(liveData?.tilt?.deviationDegrees);

  const isCurrentPowerAvailable = Boolean(liveData?.availability?.currentPowerAvailable);
  const currA = liveData?.electrical?.current_A;
  const currMA = liveData?.electrical?.current_mA;
  const powW = liveData?.electrical?.power_W;
  const powMW = liveData?.electrical?.power_mW;

  const fCurrent = formatCurrent(currA, currMA, isCurrentPowerAvailable);
  const fPower = formatPower(powW, powMW, isCurrentPowerAvailable);
  const hasLiveElectrical = isCurrentPowerAvailable && fCurrent.value !== 'Unavailable';

  const envAlert = liveData?.alerts?.environment;
  const getEnvAlertSeverity = () => {
    if (!envAlert) return 'neutral';
    const low = envAlert.toLowerCase();
    if (low.includes('no dust') || low.includes('baseline')) return 'normal';
    if (low.includes('shading') || low.includes('dust') || low.includes('rain')) return 'warning';
    return 'neutral';
  };

  const recentHistory = history?.allRecords ? history.allRecords.slice(0, 5) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">Live performance and health of your solar monitoring system.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isDeviceActuallyOnline ? (
            <span className="status-badge normal">
              <span className="status-indicator-dot" />
              <span>Receiving Live Updates</span>
            </span>
          ) : (
            <span className="status-badge warning">
              <span className="status-indicator-dot" />
              <span>{firebaseConnected ? 'Waiting for ESP32' : 'Firebase Disconnected'}</span>
            </span>
          )}
        </div>
      </div>

      {/* Primary KPI Grid (4 Cards) */}
      <section className="kpi-grid-4">
        <MetricCard
          icon={Zap}
          label="Total Voltage"
          value={vTot.value}
          unit={vTot.unit}
          accent="green"
          secondaryText="Combined voltage of both series-connected panels"
          badge={vTot.value !== 'N/A' ? 'Calibrated' : 'Unavailable'}
          badgeType={vTot.value !== 'N/A' ? 'normal' : 'neutral'}
        />
        <MetricCard
          icon={Sun}
          label="Panel 1 Voltage"
          value={vP1.value}
          unit={vP1.unit}
          accent="blue"
          secondaryText="Measured panel voltage (GPIO 34 ADC)"
        />
        <MetricCard
          icon={Sun}
          label="Panel 2 Voltage"
          value={vP2.value}
          unit={vP2.unit}
          accent="green"
          secondaryText="Calculated: V_Total - V_Panel1"
          badge="Derived"
          badgeType="info"
        />
        <MetricCard
          icon={Thermometer}
          label="Ambient Temperature"
          value={tAmb.value}
          unit={tAmb.unit}
          accent="amber"
          secondaryText="Current ambient reading from DHT11"
        />
      </section>

      {/* Live Electrical Current & Power (INA219) */}
      <section className="kpi-grid-2">
        <MetricCard
          icon={Activity}
          label="Current (INA219)"
          value={fCurrent.value}
          unit={fCurrent.value !== 'Unavailable' ? fCurrent.unit : ''}
          accent="blue"
          secondaryText={fCurrent.subValue ? `Equivalent to ${fCurrent.subValue}` : (hasLiveElectrical ? 'Live current from INA219 sensor' : 'Current reading unavailable')}
          badge={hasLiveElectrical ? 'Live Reading' : 'Unavailable'}
          badgeType={hasLiveElectrical ? 'normal' : 'neutral'}
        />
        <MetricCard
          icon={Zap}
          label="Power Output"
          value={fPower.value}
          unit={fPower.value !== 'Unavailable' ? fPower.unit : ''}
          accent="amber"
          secondaryText={fPower.subValue ? `Equivalent to ${fPower.subValue}` : (hasLiveElectrical ? 'Live solar power output' : 'Power reading unavailable')}
          badge={hasLiveElectrical ? 'Live Reading' : 'Unavailable'}
          badgeType={hasLiveElectrical ? 'normal' : 'neutral'}
        />
      </section>

      {/* Temperature Section (Side-by-side Panel Cards) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <h2 className="section-heading">
          <Thermometer size={18} color="#4ADE80" />
          <span>Panel Temperature</span>
        </h2>
        <div className="grid-two-col">
          <PanelCard
            panelNumber={1}
            title="Solar Panel 1"
            voltage={liveData?.voltage?.panel1V}
            temperature={liveData?.temperature?.panel1C}
            voltageStatus={vP1.value !== 'N/A' ? 'Measured' : 'Unavailable'}
            voltageStatusType={vP1.value !== 'N/A' ? 'normal' : 'neutral'}
            temperatureStatus={liveData?.temperature?.status || 'Active'}
            temperatureStatusType="normal"
            isCalculatedVoltage={false}
          />
          <PanelCard
            panelNumber={2}
            title="Solar Panel 2"
            voltage={liveData?.voltage?.panel2V}
            temperature={liveData?.temperature?.panel2C}
            voltageStatus={vP2.value !== 'N/A' ? 'Calculated' : 'Unavailable'}
            voltageStatusType={vP2.value !== 'N/A' ? 'info' : 'neutral'}
            temperatureStatus={liveData?.temperature?.status || 'Active'}
            temperatureStatusType="normal"
            isCalculatedVoltage={true}
          />
        </div>
      </section>

      {/* Environmental Summary and System Health */}
      <section className="grid-two-col">
        {/* Environment Summary Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <Sun size={17} color="#FBBF24" />
              <h3 className="card-title">Environment Summary</h3>
            </div>
            <StatusBadge type={getEnvAlertSeverity()} label={envAlert ? 'Active Logic' : 'No Alert Data'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
            <div style={{ padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
              <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Relative Humidity</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 2 }}>
                <span className="tabular-nums" style={{ fontSize: 20, fontWeight: 700, color: '#38BDF8' }}>
                  {hum.value}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{hum.unit}</span>
              </div>
            </div>

            <div style={{ padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
              <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Ambient Temp (DHT11)</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 2 }}>
                <span className="tabular-nums" style={{ fontSize: 20, fontWeight: 700, color: '#FBBF24' }}>
                  {tAmb.value}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{tAmb.unit}</span>
              </div>
            </div>

            <div style={{ padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
              <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>LDR 1 Reading</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 2 }}>
                <span className="tabular-nums" style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {ldr1.value}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>ADC</span>
              </div>
            </div>

            <div style={{ padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
              <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>LDR 2 Reading</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 2 }}>
                <span className="tabular-nums" style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {ldr2.value}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>ADC</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 6 }}>
              Current Environmental Alert
            </span>
            {envAlert ? (
              <AlertBanner
                title="Environmental Indicator"
                description={envAlert}
                severity={getEnvAlertSeverity()}
                source="ESP32 Heuristic"
              />
            ) : (
              <div style={{ padding: '10px 14px', background: 'var(--neutral-bg)', borderRadius: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                Alert data unavailable. Start system with clean panels in bright sunlight to initialize baseline.
              </div>
            )}
          </div>
        </div>

        {/* System Health Summary Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <Radio size={17} color="#38BDF8" />
              <h3 className="card-title">System Health Summary</h3>
            </div>
            <StatusBadge
              type={isDeviceActuallyOnline ? 'normal' : 'critical'}
              label={isDeviceActuallyOnline ? 'Operational' : 'Attention Required'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* ESP32 Status */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>ESP32 Hardware</span>
              <StatusBadge
                type={isDeviceActuallyOnline ? 'normal' : 'critical'}
                label={isDeviceActuallyOnline ? 'Online & Streaming' : 'Offline / Inactive'}
              />
            </div>

            {/* Wi-Fi RSSI */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Wi-Fi RSSI</span>
              <span className="tabular-nums font-mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                {rssi.full}
              </span>
            </div>

            {/* Firebase Status */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Firebase RTDB</span>
              <StatusBadge
                type={firebaseConnected ? 'normal' : 'critical'}
                label={firebaseConnected ? 'WebSocket Connected' : 'Disconnected'}
              />
            </div>

            {/* Security Status */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Security Switches</span>
              <StatusBadge
                type={liveData?.security?.status?.includes('SECURE') ? 'normal' : 'critical'}
                label={liveData?.security?.status || 'Unknown'}
              />
            </div>

            {/* Tilt Status */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Tilt & Orientation</span>
              <span className="tabular-nums" style={{ fontSize: 12, color: 'var(--text-primary)' }}>
                {tDev.full} ({liveData?.tilt?.trackerStatus || 'UNKNOWN'})
              </span>
            </div>

            {/* Data Freshness */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Data Freshness</span>
              <StatusBadge
                type={isFresh ? 'normal' : 'warning'}
                label={isFresh ? 'Fresh (<60s)' : 'Stale (>60s)'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Recent Activity Snapshot */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <Clock size={17} color="#38BDF8" />
            <h3 className="card-title">Recent Telemetry History</h3>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Latest records from /BIT_Solar/history</span>
        </div>

        {recentHistory.length === 0 ? (
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', padding: '12px 0' }}>
            No historical records stored in Firebase yet. The ESP32 pushes history at 60-second intervals.
          </p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Panel 1 V</th>
                  <th>Panel 2 V</th>
                  <th>Total V</th>
                  <th>Panel 1 °C</th>
                  <th>Panel 2 °C</th>
                  <th>Ambient °C</th>
                  <th>Security</th>
                  <th>Tilt Status</th>
                </tr>
              </thead>
              <tbody>
                {recentHistory.map((rec, i) => (
                  <tr key={rec.id || i}>
                    <td className="font-mono" style={{ fontSize: 11 }}>{formatTimestamp(rec.timestamp)}</td>
                    <td>{formatVoltage(rec.voltage?.panel1V).full}</td>
                    <td>{formatVoltage(rec.voltage?.panel2V).full}</td>
                    <td style={{ fontWeight: 600, color: '#4ADE80' }}>{formatVoltage(rec.voltage?.totalV).full}</td>
                    <td>{formatTemperature(rec.temperature?.panel1C).full}</td>
                    <td>{formatTemperature(rec.temperature?.panel2C).full}</td>
                    <td>{formatTemperature(rec.temperature?.ambientC).full}</td>
                    <td>
                      <StatusBadge
                        type={rec.security?.status?.includes('SECURE') ? 'normal' : 'critical'}
                        label={rec.security?.status || 'N/A'}
                      />
                    </td>
                    <td>{rec.tilt?.trackerStatus || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
