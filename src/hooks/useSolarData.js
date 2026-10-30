import { useState, useEffect, useCallback, useRef } from 'react';
import { subscribeToLiveSolarData, subscribeToFirebaseConnection } from '../services/solarDataService';

const FRESHNESS_THRESHOLD_MS = (Number(import.meta.env.VITE_DATA_FRESHNESS_THRESHOLD_SEC) || 60) * 1000;

export function useSolarData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [firebaseConnected, setFirebaseConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [timeSinceLastUpdate, setTimeSinceLastUpdate] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const unsubscribeLiveRef = useRef(null);
  const unsubscribeConnRef = useRef(null);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setRetryCount((c) => c + 1);
  }, []);

  // Listen to Firebase Realtime Database socket connectivity (.info/connected)
  useEffect(() => {
    const unsubConn = subscribeToFirebaseConnection((connected) => {
      setFirebaseConnected(connected);
    });
    unsubscribeConnRef.current = unsubConn;
    return () => {
      if (unsubConn) unsubConn();
    };
  }, []);

  // Listen to live data at /BIT_Solar/current
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    if (unsubscribeLiveRef.current) {
      unsubscribeLiveRef.current();
      unsubscribeLiveRef.current = null;
    }

    const unsubData = subscribeToLiveSolarData(
      (normalizedData) => {
        if (!isMounted) return;
        setData(normalizedData);
        setLoading(false);
        setError(null);
        if (normalizedData) {
          setLastUpdated(Date.now());
        }
      },
      (err) => {
        if (!isMounted) return;
        console.error('Solar telemetry hook error:', err);
        setError(err);
        setLoading(false);
      }
    );

    unsubscribeLiveRef.current = unsubData;

    return () => {
      isMounted = false;
      if (unsubData) unsubData();
    };
  }, [retryCount]);

  // Compute data freshness dynamically
  useEffect(() => {
    const interval = setInterval(() => {
      if (!lastUpdated) {
        setTimeSinceLastUpdate(null);
        return;
      }
      const elapsed = Math.floor((Date.now() - lastUpdated) / 1000);
      setTimeSinceLastUpdate(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [lastUpdated]);

  const isFresh = Boolean(lastUpdated && (Date.now() - lastUpdated) <= FRESHNESS_THRESHOLD_MS);

  // Device-reported state versus freshness
  const deviceReportedOnline = Boolean(data?.device?.online);
  const isDeviceActuallyOnline = deviceReportedOnline && isFresh;

  return {
    data,
    loading,
    error,
    firebaseConnected,
    deviceReportedOnline,
    isDeviceActuallyOnline,
    lastUpdated,
    timeSinceLastUpdate,
    isFresh,
    retry
  };
}
