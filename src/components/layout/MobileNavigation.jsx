import React from 'react';
import { NavLink } from 'react-router-dom';
import { X, Zap, Wifi, WifiOff } from 'lucide-react';
import { NAV_ITEMS } from './Sidebar';
import StatusBadge from '../common/StatusBadge';

export default function MobileNavigation({
  isOpen,
  onClose,
  isDeviceActuallyOnline,
  deviceReportedOnline,
  firebaseConnected
}) {
  if (!isOpen) return null;

  return (
    <>
      <div
        className="mobile-nav-backdrop"
        style={{ display: 'block' }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={`mobile-nav-drawer ${isOpen ? 'open' : ''}`} role="dialog" aria-modal="true">
        <div className="sidebar-header" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-icon-box">
              <Zap size={20} strokeWidth={2.2} />
            </div>
            <div className="brand-text">
              <span className="brand-title">BIT Solar</span>
              <span className="brand-subtitle">Monitor</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close mobile navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon size={18} className="nav-icon" />
                <span className="nav-text">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-device-status">
            {isDeviceActuallyOnline ? (
              <Wifi size={14} color="#22C55E" />
            ) : (
              <WifiOff size={14} color="#F87171" />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Status</span>
              <StatusBadge
                type={isDeviceActuallyOnline ? 'normal' : 'critical'}
                label={isDeviceActuallyOnline ? 'Online' : 'Offline'}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
