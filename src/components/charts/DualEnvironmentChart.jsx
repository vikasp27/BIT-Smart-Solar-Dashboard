import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { formatTimeShort, isAvailable } from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

function CustomEnvTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="custom-chart-tooltip">
      <div className="tooltip-time">Time: {label}</div>
      {payload.map((entry, index) => (
        <div key={`tooltip-${index}`} className="tooltip-row">
          <div className="tooltip-label-group">
            <span className="tooltip-color-dot" style={{ backgroundColor: entry.color }} />
            <span>{entry.name}:</span>
          </div>
          <span className="tooltip-value">
            {typeof entry.value === 'number'
              ? `${entry.value.toFixed(1)} ${entry.unit || ''}`
              : 'N/A'}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function DualEnvironmentChart({ records = [], height = 320 }) {
  if (!records || records.length === 0) {
    return <EmptyState title="No Historical Environmental Records" description="No ambient DHT11 records found in /BIT_Solar/history for this period." minHeight={height} />;
  }

  const chartData = records.map((r, i) => {
    const timeLabel = r.timestamp ? formatTimeShort(r.timestamp) : `Pt #${i + 1}`;
    const amb = (r.temperature && isAvailable(r.temperature.ambientC) && r.temperature.ambientC > -50)
      ? r.temperature.ambientC
      : null;
    const hum = (r.environment && isAvailable(r.environment.humidityRH) && r.environment.humidityRH >= 0)
      ? r.environment.humidityRH
      : null;

    return {
      time: timeLabel,
      timestamp: r.timestamp,
      ambientC: amb,
      humidityRH: hum
    };
  });

  return (
    <div className="chart-container-inner" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="#1E2A3D" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="time"
            stroke="#75849B"
            tick={{ fill: '#75849B', fontSize: 11 }}
            tickLine={{ stroke: '#243249' }}
          />
          {/* Left Y Axis: Temperature (°C) */}
          <YAxis
            yAxisId="left"
            stroke="#FBBF24"
            tick={{ fill: '#FBBF24', fontSize: 11 }}
            tickLine={{ stroke: '#785A1D' }}
            unit=" °C"
            domain={['auto', 'auto']}
          />
          {/* Right Y Axis: Humidity (% RH) */}
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#38BDF8"
            tick={{ fill: '#38BDF8', fontSize: 11 }}
            tickLine={{ stroke: '#245071' }}
            unit=" %"
            domain={[0, 100]}
          />
          <Tooltip content={<CustomEnvTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: 12 }}
            iconType="circle"
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="ambientC"
            name="Ambient Temperature"
            unit="°C"
            stroke="#FBBF24"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: '#0B1120', strokeWidth: 2 }}
            connectNulls={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="humidityRH"
            name="Relative Humidity"
            unit="% RH"
            stroke="#38BDF8"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: '#0B1120', strokeWidth: 2 }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
