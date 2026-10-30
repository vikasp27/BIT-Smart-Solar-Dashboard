import React, { useState, useEffect } from 'react';
import { Menu, Bell, Database, Wifi, Clock, RefreshCw, User, LogIn, LogOut } from 'lucide-react';
import { onAuthStateChanged, signOut } from '@firebase/auth';
import { auth } from '../../lib/firebase';
import StatusBadge from '../common/StatusBadge';
import NotificationPanel from '../alerts/NotificationPanel';
import AuthModal from '../auth/AuthModal';
import { formatTimeShort } from '../../utils/formatters';

export default function Topbar({
  pageTitle = 'Dashboard',
  pageDescription = '',
  firebaseConnected = false,
  isDeviceActuallyOnline = false,
  deviceReportedOnline = false,
  lastUpdated = null,
  timeSinceLastUpdate = null,
  isFresh = false,
  notifications = [],
  onDismissNotification = null,
  onClearNotifications = null,
  onOpenMobileMenu = () => {},
  onRetry = null
}) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  const handleSignOut = async () => {
    try {
      if (auth) await signOut(auth);
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

  const getFirebaseBadge = () => {
    if (firebaseConnected) {
      return { type: 'normal', label: 'Firebase Connected' };
    }
    return { type: 'critical', label: 'Firebase Disconnected' };
  };

  const getDeviceBadge = () => {
    if (!firebaseConnected) {
      return { type: 'neutral', label: 'Waiting for Firebase' };
    }
    if (isDeviceActuallyOnline) {
      return { type: 'normal', label: 'Device Online' };
    }
    if (deviceReportedOnline && !isFresh) {
      return { type: 'warning', label: 'Data Stale' };
    }
    return { type: 'critical', label: 'Device Offline' };
  };

  const fbBadge = getFirebaseBadge();
  const devBadge = getDeviceBadge();

  return (
    <>
      <header className="app-topbar">
        {/* Left Area */}
        <div className="topbar-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onOpenMobileMenu}
            aria-label="Open mobile navigation menu"
          >
            <Menu size={20} />
          </button>
          <div className="topbar-heading">
            <h1 className="topbar-title">{pageTitle}</h1>
            {pageDescription && <p className="topbar-desc">{pageDescription}</p>}
          </div>
        </div>

        {/* Right Area */}
        <div className="topbar-right">
          {/* Status Indicators Group */}
          <div className="status-pills-group">
            {/* Firebase Connection Badge */}
            <div title={firebaseConnected ? 'Connected to Firebase Realtime Database' : 'Disconnected from Firebase Realtime Database'}>
              <StatusBadge
                type={fbBadge.type}
                label={fbBadge.label}
                icon={Database}
              />
            </div>

            {/* ESP32 Device Badge */}
            <div title={devBadge.label} className="hide-mobile">
              <StatusBadge
                type={devBadge.type}
                label={devBadge.label}
                icon={Wifi}
              />
            </div>

            {/* Last Update Metadata */}
            {lastUpdated ? (
              <div
                className="status-badge neutral hide-mobile"
                title={`Last payload received at ${new Date(lastUpdated).toLocaleTimeString()}`}
              >
                <Clock size={12} />
                <span className="tabular-nums">
                  {timeSinceLastUpdate !== null ? `${timeSinceLastUpdate}s ago` : formatTimeShort(lastUpdated)}
                </span>
              </div>
            ) : (
              <div className="status-badge neutral hide-mobile">
                <Clock size={12} />
                <span>Waiting for data</span>
              </div>
            )}
          </div>

          {/* User Auth indicator / button */}
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                className="status-badge info hide-mobile font-mono"
                style={{ fontSize: 11, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}
                title={`Signed in as ${currentUser.email}`}
              >
                <User size={12} />
                <span>{currentUser.email?.split('@')[0]}</span>
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={handleSignOut}
                title="Sign Out from Firebase"
                aria-label="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setIsAuthModalOpen(true)}
              title="Sign in with Firebase credentials"
            >
              <LogIn size={13} />
              <span className="hide-mobile">Sign In</span>
            </button>
          )}

          {/* Retry Button if disconnected */}
          {!firebaseConnected && onRetry && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRetry}
              title="Retry Firebase connection"
            >
              <RefreshCw size={13} />
              <span>Retry</span>
            </button>
          )}

          {/* Notification Bell */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              aria-label="View system notifications"
              aria-expanded={isNotificationOpen}
            >
              <Bell size={18} />
              {notifications.length > 0 && <span className="notification-badge-dot" />}
            </button>

            <NotificationPanel
              isOpen={isNotificationOpen}
              onClose={() => setIsNotificationOpen(false)}
              notifications={notifications}
              onDismiss={onDismissNotification}
              onClearAll={onClearNotifications}
            />
          </div>
        </div>
      </header>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={() => {
          if (onRetry) onRetry();
        }}
      />
    </>
  );
}
