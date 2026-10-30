import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CalendarDays,
  Zap,
  Thermometer,
  Droplets,
  TrendingUp,
  FileSpreadsheet,
  RefreshCw,
  Clock
} from 'lucide-react';
import MetricCard from '../components/cards/MetricCard';
import VoltageChart from '../components/charts/VoltageChart';
import TemperatureChart from '../components/charts/TemperatureChart';
import LightChart from '../components/charts/LightChart';
import DualEnvironmentChart from '../components/charts/DualEnvironmentChart';
import HistoryTable from '../components/tables/HistoryTable';
import LoadingState from '../components/common/LoadingState';
import { formatVoltage, formatTemperature, formatHumidity } from '../utils/formatters';

const TIME_RANGES = [
  { key: '1h', label: 'Last hour' },
  { key: '6h', label: 'Last 6 hours' },
  { key: '24h', label: 'Last 24 hours' },
  { key: '7d', label: 'Last 7 days' },
  { key: 'all', label: 'All records' }
];

export default function PerformanceHistory() {
  const { history } = useOutletContext();
  const {
    records,
    allRecords,
    chartRecords,
    stats,
    loading,
    timeRange,
    setTimeRange,
    refresh
  } = history;

  const [activeChartTab, setActiveChartTab] = useState('voltage'); // 'voltage' | 'temperature' | 'environment' | 'light'

  if (loading && records.length === 0) {
    return <LoadingState message="Fetching historical telemetry records from Firebase /BIT_Solar/history..." />;
  }

  const fLatestV = formatVoltage(stats.latestTotalV);
  const fAvgV = formatVoltage(stats.avgTotalV);
  const fMaxV = formatVoltage(stats.maxTotalV);
  const fLatestT = formatTemperature(stats.latestAmbientC);
  const fAvgT = formatTemperature(stats.avgAmbientC);
  const fLatestH = formatHumidity(stats.latestHumidity);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Page Header & 8.1 Time-range Selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Performance History</h1>
          <p className="page-subtitle">Review recorded sensor measurements and compare changes over time.</p>
        </div>

        {/* Time Filter Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--bg-card)', padding: 4, borderRadius: 8, border: '1px solid var(--border-standard)', gap: 4 }}>
          {TIME_RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              className={`btn btn-sm ${timeRange === r.key ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '4px 10px', border: 'none', borderRadius: 6 }}
              onClick={() => setTimeRange(r.key)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 8.2 Historical KPI Summary */}
      <section className="kpi-grid-3">
        <MetricCard
          icon={Zap}
          label="Latest Series Voltage"
          value={fLatestV.value}
          unit={fLatestV.unit}
          accent="green"
          secondaryText={`Latest value in ${timeRange} range`}
        />
        <MetricCard
          icon={TrendingUp}
          label="Average Series Voltage"
          value={fAvgV.value}
          unit={fAvgV.unit}
          accent="blue"
          secondaryText={`Mean total voltage across ${stats.count} records`}
        />
        <MetricCard
          icon={Zap}
          label="Peak Series Voltage"
          value={fMaxV.value}
          unit={fMaxV.unit}
          accent="amber"
          secondaryText="Maximum recorded voltage in interval"
        />
        <MetricCard
          icon={Thermometer}
          label="Latest Ambient Temp"
          value={fLatestT.value}
          unit={fLatestT.unit}
          accent="amber"
          secondaryText="Latest ambient temperature record"
        />
        <MetricCard
          icon={Thermometer}
          label="Average Ambient Temp"
          value={fAvgT.value}
          unit={fAvgT.unit}
          accent="blue"
          secondaryText="Mean ambient temperature in interval"
        />
        <MetricCard
          icon={Droplets}
          label="Latest Humidity"
          value={fLatestH.value}
          unit={fLatestH.unit}
          accent="green"
          secondaryText="Latest relative humidity record"
        />
      </section>

      {/* 8.3 Historical Visualizations with Tab Selector */}
      <section className="chart-card">
        <div className="chart-header">
          <div className="chart-title-area">
            <h3 className="chart-title">Historical Telemetry Trends</h3>
            <span className="chart-subtitle">
              Displaying {chartRecords.length} records for range: {TIME_RANGES.find((r) => r.key === timeRange)?.label}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, backgroundColor: 'var(--bg-secondary)', padding: 3, borderRadius: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${activeChartTab === 'voltage' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ border: 'none', padding: '4px 8px' }}
              onClick={() => setActiveChartTab('voltage')}
            >
              Voltage
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeChartTab === 'temperature' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ border: 'none', padding: '4px 8px' }}
              onClick={() => setActiveChartTab('temperature')}
            >
              Temperature
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeChartTab === 'environment' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ border: 'none', padding: '4px 8px' }}
              onClick={() => setActiveChartTab('environment')}
            >
              Environment
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeChartTab === 'light' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ border: 'none', padding: '4px 8px' }}
              onClick={() => setActiveChartTab('light')}
            >
              Light (LDR)
            </button>
          </div>
        </div>

        {activeChartTab === 'voltage' && (
          <VoltageChart records={chartRecords} height={340} />
        )}
        {activeChartTab === 'temperature' && (
          <TemperatureChart records={chartRecords} height={340} showAmbient={true} />
        )}
        {activeChartTab === 'environment' && (
          <DualEnvironmentChart records={chartRecords} height={340} />
        )}
        {activeChartTab === 'light' && (
          <LightChart records={chartRecords} height={340} />
        )}
      </section>

      {/* 8.4 Historical Records Table & 8.5 Export */}
      <section className="card">
        <div className="card-header">
          <div className="card-title-group">
            <Clock size={18} color="#38BDF8" />
            <h3 className="card-title">Recorded Telemetry Log</h3>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sorted newest first</span>
        </div>

        <HistoryTable
          records={records}
          loading={loading}
          onRefresh={refresh}
        />
      </section>
    </div>
  );
}
