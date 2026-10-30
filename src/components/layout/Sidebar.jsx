import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PanelsTopLeft,
  Sun,
  CloudSun,
  LineChart,
  Compass,
  ShieldCheck,
  Cpu,
  ChevronLeft,
  ChevronRight,
  Zap,
  Wifi,
  WifiOff
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export const NAV_ITEMS = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/solar-panels', label: 'Solar Panels', icon: PanelsTopLeft },
  { path: '/light-shading', label: 'Light & Shading', icon: Sun },
  { path: '/environment', label: 'Environment', icon: CloudSun },
  { path: '/performance-history', label: 'Performance History', icon: LineChart },
  { path: '/tilt-orientation', label: 'Tilt & Orientation', icon: Compass },
  { path: '/security', label: 'Security', icon: ShieldCheck },
  { path: '/system-status', label: 'System Status', icon: Cpu }
];

export default function Sidebar({
  isCollapsed = false,
  onToggleCollapse = () => {},
  isDeviceActuallyOnline = false,
  deviceReportedOnline = false,
  firebaseConnected = false
}) {
  const getDeviceStatusLabel = () => {
    if (!firebaseConnected) return 'Offline (Firebase Disconnected)';
    if (isDeviceActuallyOnline) return 'Device Online';
    if (deviceReportedOnline) return 'Device Stale';
    return 'Device Offline';
  };

  const getDeviceBadgeType = () => {
    if (isDeviceActuallyOnline) return 'normal';
    if (deviceReportedOnline) return 'warning';
    return 'critical';
  };

  return (
    <aside className={`app-sidebar ${isCollapsed ? 'collapsed' : ''}`} aria-label="Main Navigation">
      {/* Brand Header */}
      <div className="sidebar-header">
        <div className="brand-icon-box" title="BIT Solar Monitor">
          <Zap size={20} strokeWidth={2.2} />
        </div>
        {!isCollapsed && (
          <div className="brand-text">
            <span className="brand-title">BIT Solar Monitor</span>
            <span className="brand-subtitle">Performance Platform</span>
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon size={18} className="nav-icon" strokeWidth={1.9} />
              {!isCollapsed && <span className="nav-text">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        {!isCollapsed && (
          <div className="sidebar-device-status">
            {isDeviceActuallyOnline ? (
              <Wifi size={14} color="#22C55E" />
            ) : (
              <WifiOff size={14} color="#F87171" />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Hardware State</span>
              <StatusBadge type={getDeviceBadgeType()} label={getDeviceStatusLabel()} />
            </div>
          </div>
        )}

        <button
          type="button"
          className="collapse-btn"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </aside>
  );
}
