import { useState, useEffect, useCallback, useMemo } from 'react';
import { subscribeToSolarHistory, fetchSolarHistory } from '../services/solarDataService';
import { filterHistoryByRange, calculateHistoryStats } from '../utils/historyHelpers';

export function useSolarHistory(initialRange = '24h', limit = 200) {
  const [allRecords, setAllRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState(initialRange);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const unsub = subscribeToSolarHistory(
      (records) => {
        if (!isMounted) return;
        setAllRecords(records);
        setLoading(false);
        setError(null);
      },
      (err) => {
        if (!isMounted) return;
        console.error('History hook subscription error:', err);
        setError(err);
        setLoading(false);
      },
      limit
    );

    return () => {
      isMounted = false;
      if (unsub) unsub();
    };
  }, [refreshKey, limit]);

  // Filtered records based on active timeRange
  const filteredRecords = useMemo(() => {
    return filterHistoryByRange(allRecords, timeRange);
  }, [allRecords, timeRange]);

  // Chronologically ascending records for charts (left-to-right time progression)
  const chartRecords = useMemo(() => {
    return [...filteredRecords].reverse();
  }, [filteredRecords]);

  // Summary statistics for KPI summaries
  const stats = useMemo(() => {
    return calculateHistoryStats(filteredRecords);
  }, [filteredRecords]);

  return {
    records: filteredRecords,
    allRecords,
    chartRecords,
    stats,
    loading,
    error,
    timeRange,
    setTimeRange,
    refresh
  };
}
