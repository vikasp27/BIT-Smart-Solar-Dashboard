import React, { useState, useMemo } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import MobileNavigation from './MobileNavigation';
import { useSolarData } from '../../hooks/useSolarData';
import { useSolarHistory } from '../../hooks/useSolarHistory';

const PAGE_META = {
  '/': {
    title: 'Overview',
    description: 'Live performance and health of your solar monitoring system.'
  },
  '/solar-panels': {
    title: 'Solar Panels',
    description: 'Inspect individual panel voltage, temperature, and comparative readings.'
  },
  '/light-shading': {
    title: 'Light & Shading',
    description: 'Compare light-sensor readings and review possible shading indicators.'
  },
  '/environment': {
    title: 'Environment',
    description: 'Monitor ambient conditions and possible environmental effects on panel performance.'
  },
  '/performance-history': {
    title: 'Performance History',
    description: 'Review recorded sensor measurements and compare changes over time.'
  },
  '/tilt-orientation': {
    title: 'Tilt & Orientation',
    description: 'Inspect ADXL345 acceleration readings and monitor orientation deviation.'
  },
  '/security': {
    title: 'Security',
    description: 'Monitor limit-switch states and review security-related status information.'
  },
  '/system-status': {
    title: 'System Status',
    description: 'Inspect device connectivity, data availability, and monitoring-system health.'
  }
};

export default function AppLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState(new Set());

  const location = useLocation();
  const currentMeta = PAGE_META[location.pathname] || {
    title: 'BIT Solar Monitor',
    description: 'Performance Monitoring Platform'
  };

  // Live Firebase telemetry
  const {
    data: liveData,
    loading: liveLoading,
    error: liveError,
    firebaseConnected,
    deviceReportedOnline,
    isDeviceActuallyOnline,
    lastUpdated,
    timeSinceLastUpdate,
    isFresh,
    retry: retryLive
  } = useSolarData();

  // Historical records
  const history = useSolarHistory('24h', 200);

  // Compute live notifications from real telemetry
  const notifications = useMemo(() => {
    const list = [];

    // 1. Firebase Read Error
    if (liveError) {
      list.push({
        id: 'firebase-error',
        type: 'error',
        title: 'Firebase Connection Error',
        message: liveError.message,
        source: 'Firebase Client',
        timestamp: Date.now()
      });
    }

    // 2. Security Limit Switch Alerts
    if (liveData?.security?.limitSwitch1Open || liveData?.security?.limitSwitch2Open) {
      list.push({
        id: 'security-alert',
        type: 'security',
        title: 'Security Alert: Limit Switch Open',
        message: `Security status is ${liveData?.security?.status || 'OPEN'}. Check panel physical housing.`,
        source: 'ESP32 Security Logic',
        timestamp: lastUpdated
      });
    }

    // 3. Tilt Warning or Critical
    if (liveData?.tilt?.trackerStatus === 'CRITICAL' || liveData?.tilt?.trackerStatus === 'WARNING') {
      list.push({
        id: 'tilt-alert',
        type: 'warning',
        title: `Tilt Deviation: ${liveData.tilt.trackerStatus}`,
        message: `Current deviation is ${liveData.tilt.deviationDegrees ?? 'N/A'}°. Threshold exceeded.`,
        source: 'ADXL345 Logic',
        timestamp: lastUpdated
      });
    }

    // 4. Environmental Alert from ESP32
    if (
      liveData?.alerts?.environment &&
      !liveData.alerts.environment.toLowerCase().includes('no dust') &&
      !liveData.alerts.environment.toLowerCase().includes('baseline')
    ) {
      list.push({
        id: 'env-alert',
        type: 'warning',
        title: 'Environmental Indicator',
        message: liveData.alerts.environment,
        source: 'ESP32 Heuristic',
        timestamp: lastUpdated
      });
    }

    // 5. Stale Data Notice
    if (deviceReportedOnline && !isFresh && lastUpdated) {
      list.push({
        id: 'stale-data',
        type: 'warning',
        title: 'Telemetry Stale',
        message: `No new telemetry received for ${timeSinceLastUpdate ?? '>60'} seconds.`,
        source: 'Dashboard Freshness Check',
        timestamp: lastUpdated
      });
    }

    return list.filter((n) => !dismissedNotificationIds.has(n.id));
  }, [liveData, liveError, isFresh, deviceReportedOnline, lastUpdated, timeSinceLastUpdate, dismissedNotificationIds]);

  const handleDismissNotification = (id) => {
    setDismissedNotificationIds((prev) => new Set(prev).add(id));
  };

  const handleClearNotifications = () => {
    const allIds = notifications.map((n) => n.id);
    setDismissedNotificationIds((prev) => new Set([...prev, ...allIds]));
  };

  return (
    <div className="app-container">
      {/* Desktop Left Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isDeviceActuallyOnline={isDeviceActuallyOnline}
        deviceReportedOnline={deviceReportedOnline}
        firebaseConnected={firebaseConnected}
      />

      {/* Mobile Drawer Navigation */}
      <MobileNavigation
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        isDeviceActuallyOnline={isDeviceActuallyOnline}
        deviceReportedOnline={deviceReportedOnline}
        firebaseConnected={firebaseConnected}
      />

      {/* Main Content Area */}
      <div className="app-main">
        <Topbar
          pageTitle={currentMeta.title}
          pageDescription={currentMeta.description}
          firebaseConnected={firebaseConnected}
          isDeviceActuallyOnline={isDeviceActuallyOnline}
          deviceReportedOnline={deviceReportedOnline}
          lastUpdated={lastUpdated}
          timeSinceLastUpdate={timeSinceLastUpdate}
          isFresh={isFresh}
          notifications={notifications}
          onDismissNotification={handleDismissNotification}
          onClearNotifications={handleClearNotifications}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onRetry={retryLive}
        />

        <main className="page-content">
          <Outlet
            context={{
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
            }}
          />
        </main>
      </div>
    </div>
  );
}
