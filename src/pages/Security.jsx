import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, Lock, Unlock, Volume2, Info, Clock } from 'lucide-react';
import MetricCard from '../components/cards/MetricCard';
import StatusBadge from '../components/common/StatusBadge';
import AlertBanner from '../components/alerts/AlertBanner';
import LoadingState from '../components/common/LoadingState';
import { formatTimestamp, formatTimeShort } from '../utils/formatters';

export default function Security() {
  const { liveData, liveLoading, lastUpdated, history } = useOutletContext();

  if (liveLoading && !liveData) {
    return <LoadingState message="Loading physical security and switch status..." />;
  }

  const rawStatus = liveData?.security?.status;
  const sw1Open = liveData?.security?.limitSwitch1Open;
  const sw2Open = liveData?.security?.limitSwitch2Open;

  const isSecure = rawStatus && String(rawStatus).toUpperCase().includes('SECURE');
  const isSwitchOpen = rawStatus && String(rawStatus).toUpperCase().includes('OPEN');

  const getStatusSeverity = () => {
    if (!rawStatus) return 'neutral';
    if (isSecure) return 'normal';
    if (isSwitchOpen) return 'critical';
    return 'neutral';
  };

  // Filter historical records that contain switch state
  const securityRecords = history?.allRecords ? history.allRecords.slice(0, 15) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page Header */}
      <div>
        <h1 className="page-title">Security</h1>
        <p className="page-subtitle">Monitor limit-switch states and review security-related status information.</p>
      </div>

      {/* 10.1 Security Status Banner */}
      <section>
        {rawStatus ? (
          <AlertBanner
            title={`Physical Security Status: ${rawStatus}`}
            description={
              isSecure
                ? 'Both physical limit switches are in the pressed (closed) state. Panel enclosures and mounting tabs are secure.'
                : 'One or more physical limit switches are in the open/released state. Potential panel tampering, dislodgement, or enclosure breach.'
            }
            severity={getStatusSeverity()}
            source="ESP32 Security Logic"
            timestamp={lastUpdated}
          />
        ) : (
          <AlertBanner
            title="Security Status Unavailable"
            description="The security.status field is not currently reported in the Firebase telemetry packet."
            severity="neutral"
            source="ESP32"
          />
        )}
      </section>

      {/* 10.2 Individual Limit Switch Cards */}
      <section className="grid-two-col">
        {/* Limit Switch 1 */}
        <div className="card card-elevated">
          <div className="card-header">
            <div className="card-title-group">
              {sw1Open ? (
                <div className="metric-icon-box red" style={{ width: 30, height: 30 }}>
                  <Unlock size={16} />
                </div>
              ) : (
                <div className="metric-icon-box green" style={{ width: 30, height: 30 }}>
                  <Lock size={16} />
                </div>
              )}
              <div>
                <h3 className="card-title">Limit Switch 1</h3>
                <span className="card-subtitle">GPIO 18 (INPUT_PULLUP circuit)</span>
              </div>
            </div>
            <StatusBadge
              type={sw1Open === undefined ? 'neutral' : sw1Open ? 'critical' : 'normal'}
              label={sw1Open === undefined ? 'Unknown' : sw1Open ? 'OPEN (Alert)' : 'CLOSED (Secure)'}
            />
          </div>

          <div style={{ padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Electrical State:</span>
              <span className="font-mono" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {sw1Open ? 'HIGH (Circuit Opened)' : 'LOW (Circuit Grounded)'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Physical Position:</span>
              <span style={{ color: sw1Open ? 'var(--critical-red)' : 'var(--solar-green-light)', fontWeight: 600 }}>
                {sw1Open ? 'Unpressed / Released' : 'Engaged / Depressed'}
              </span>
            </div>
          </div>
        </div>

        {/* Limit Switch 2 */}
        <div className="card card-elevated">
          <div className="card-header">
            <div className="card-title-group">
              {sw2Open ? (
                <div className="metric-icon-box red" style={{ width: 30, height: 30 }}>
                  <Unlock size={16} />
                </div>
              ) : (
                <div className="metric-icon-box green" style={{ width: 30, height: 30 }}>
                  <Lock size={16} />
                </div>
              )}
              <div>
                <h3 className="card-title">Limit Switch 2</h3>
                <span className="card-subtitle">GPIO 19 (INPUT_PULLUP circuit)</span>
              </div>
            </div>
            <StatusBadge
              type={sw2Open === undefined ? 'neutral' : sw2Open ? 'critical' : 'normal'}
              label={sw2Open === undefined ? 'Unknown' : sw2Open ? 'OPEN (Alert)' : 'CLOSED (Secure)'}
            />
          </div>

          <div style={{ padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Electrical State:</span>
              <span className="font-mono" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {sw2Open ? 'HIGH (Circuit Opened)' : 'LOW (Circuit Grounded)'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Physical Position:</span>
              <span style={{ color: sw2Open ? 'var(--critical-red)' : 'var(--solar-green-light)', fontWeight: 600 }}>
                {sw2Open ? 'Unpressed / Released' : 'Engaged / Depressed'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 10.4 Buzzer Information Panel */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <Volume2 size={18} color="#38BDF8" />
            <h3 className="card-title">Audio Alarm (Buzzer) Subsystem</h3>
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>GPIO 25 (Hardware Controlled)</span>
        </div>

        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-standard)',
          borderRadius: 8,
          padding: '14px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          fontSize: 12.5,
          color: 'var(--text-secondary)'
        }}>
          <p>
            The on-board piezo buzzer is driven directly by microcontroller GPIO 25 under firmware safety routines:
          </p>
          <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4, color: 'var(--text-muted)', fontSize: 12 }}>
            <li>
              <strong>Switch Opening Event:</strong> Triggers an immediate 180 ms warning pulse upon state transition.
            </li>
            <li>
              <strong>Tilt Critical Alert (≥10°):</strong> Triggers continuous 250 ms alternating oscillation alarm.
            </li>
            <li>
              <strong>Tilt Warning Alert (≥5°):</strong> Triggers intermittent 70 ms beep pulse every 1.5 seconds.
            </li>
          </ul>
          <p style={{ marginTop: 6, fontSize: 11.5, color: 'var(--text-muted)' }}>
            *No web override control is provided, preserving independent hardware failsafe guarantees.
          </p>
        </div>
      </section>

      {/* 10.3 Historical Recorded Switch States */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <Clock size={18} color="#38BDF8" />
            <h3 className="card-title">Historical Security State Log</h3>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Recorded states from /BIT_Solar/history</span>
        </div>

        {securityRecords.length === 0 ? (
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', padding: '12px 0' }}>
            No historical records logged in Firebase yet.
          </p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp (Local)</th>
                  <th>Limit Switch 1</th>
                  <th>Limit Switch 2</th>
                  <th>Reported Security Status</th>
                </tr>
              </thead>
              <tbody>
                {securityRecords.map((r, i) => {
                  const s1 = r.security?.limitSwitch1Open;
                  const s2 = r.security?.limitSwitch2Open;
                  const stat = r.security?.status || 'N/A';
                  const isSec = stat.toUpperCase().includes('SECURE');

                  return (
                    <tr key={r.id || i}>
                      <td className="font-mono" style={{ fontSize: 11 }}>{formatTimestamp(r.timestamp)}</td>
                      <td>
                        <StatusBadge
                          type={s1 ? 'critical' : 'normal'}
                          label={s1 ? 'OPEN' : 'CLOSED'}
                        />
                      </td>
                      <td>
                        <StatusBadge
                          type={s2 ? 'critical' : 'normal'}
                          label={s2 ? 'OPEN' : 'CLOSED'}
                        />
                      </td>
                      <td>
                        <StatusBadge
                          type={isSec ? 'normal' : 'critical'}
                          label={stat}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
