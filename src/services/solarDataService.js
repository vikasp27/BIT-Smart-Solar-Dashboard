import { ref, onValue, get, query, limitToLast, orderByKey } from '@firebase/database';
import { db, isFirebaseConfigured, initError } from '../lib/firebase';
import { normalizeCurrentTelemetry, normalizeHistoryRecord } from '../utils/dataNormalization';

/**
 * Solar Data Service for BIT Smart Solar Monitor.
 * Subscribes to live data from /BIT_Solar/current
 * and queries historical records from /BIT_Solar/history.
 */

export function subscribeToFirebaseConnection(onStatusChange) {
  if (!db || !isFirebaseConfigured()) {
    onStatusChange(false);
    return () => {};
  }

  try {
    const connectedRef = ref(db, '.info/connected');
    const unsubscribe = onValue(
      connectedRef,
      (snap) => {
        const isConnected = snap.val() === true;
        onStatusChange(isConnected);
      },
      (error) => {
        console.error('Error listening to .info/connected:', error);
        onStatusChange(false);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.error('Failed to attach .info/connected listener:', err);
    onStatusChange(false);
    return () => {};
  }
}

export function subscribeToLiveSolarData(onData, onError) {
  if (!isFirebaseConfigured()) {
    onError(new Error('Firebase configuration is missing or incomplete in .env'));
    return () => {};
  }

  if (initError || !db) {
    onError(initError || new Error('Firebase Database client is not initialized'));
    return () => {};
  }

  try {
    const currentRef = ref(db, 'BIT_Solar/current');
    const unsubscribe = onValue(
      currentRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          onData(null);
          return;
        }
        const raw = snapshot.val();
        const normalized = normalizeCurrentTelemetry(raw);
        onData(normalized);
      },
      (error) => {
        console.error('Firebase Realtime Database read error at /BIT_Solar/current:', error);
        onError(error);
      }
    );

    return () => {
      try {
        unsubscribe();
      } catch (err) {
        console.warn('Error unsubscribing from /BIT_Solar/current:', err);
      }
    };
  } catch (err) {
    onError(err);
    return () => {};
  }
}

export async function fetchSolarHistory(limitCount = 200) {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase configuration is missing in .env');
  }

  if (initError || !db) {
    throw initError || new Error('Firebase Database client is not initialized');
  }

  const historyRef = ref(db, 'BIT_Solar/history');
  const historyQuery = query(historyRef, orderByKey(), limitToLast(limitCount));

  const snapshot = await get(historyQuery);
  if (!snapshot.exists()) {
    return [];
  }

  const rawObj = snapshot.val();
  const records = [];

  // Sort keys in reverse chronological order (newest first)
  const keys = Object.keys(rawObj);
  for (let i = keys.length - 1; i >= 0; i--) {
    const key = keys[i];
    const rec = normalizeHistoryRecord(key, rawObj[key]);
    if (rec) {
      records.push(rec);
    }
  }

  return records;
}

export function subscribeToSolarHistory(onData, onError, limitCount = 150) {
  if (!isFirebaseConfigured() || !db) {
    if (onError) onError(new Error('Firebase not configured'));
    return () => {};
  }

  try {
    const historyRef = ref(db, 'BIT_Solar/history');
    const historyQuery = query(historyRef, orderByKey(), limitToLast(limitCount));

    const unsubscribe = onValue(
      historyQuery,
      (snapshot) => {
        if (!snapshot.exists()) {
          onData([]);
          return;
        }
        const rawObj = snapshot.val();
        const records = [];
        const keys = Object.keys(rawObj);
        for (let i = keys.length - 1; i >= 0; i--) {
          const key = keys[i];
          const rec = normalizeHistoryRecord(key, rawObj[key]);
          if (rec) {
            records.push(rec);
          }
        }
        onData(records);
      },
      (error) => {
        console.error('Error streaming /BIT_Solar/history:', error);
        if (onError) onError(error);
      }
    );

    return () => {
      try {
        unsubscribe();
      } catch (err) {
        console.warn('Error unsubscribing from /BIT_Solar/history:', err);
      }
    };
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}
