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

function CustomTempTooltip({ active, payload, label }) {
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
            {typeof entry.value === 'number' ? `${entry.value.toFixed(1)} °C` : 'N/A'}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function TemperatureChart({ records = [], height = 320, showAmbient = true }) {
  if (!records || records.length === 0) {
    return <EmptyState title="No Historical Temperature Records" description="No temperature records found in /BIT_Solar/history for this period." minHeight={height} />;
  }

  const chartData = records.map((r, i) => {
    const timeLabel = r.timestamp ? formatTimeShort(r.timestamp) : `Pt #${i + 1}`;
    const p1 = (r.temperature && isAvailable(r.temperature.panel1C) && r.temperature.panel1C > -50 && r.temperature.panel1C < 130)
      ? r.temperature.panel1C
      : null;
    const p2 = (r.temperature && isAvailable(r.temperature.panel2C) && r.temperature.panel2C > -50 && r.temperature.panel2C < 130)
      ? r.temperature.panel2C
      : null;
    const amb = (r.temperature && isAvailable(r.temperature.ambientC) && r.temperature.ambientC > -50 && r.temperature.ambientC < 130)
      ? r.temperature.ambientC
      : null;

    return {
      time: timeLabel,
      timestamp: r.timestamp,
      panel1C: p1,
      panel2C: p2,
      ambientC: amb
    };
  });

  return (
    <div className="chart-container-inner" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="#1E2A3D" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="time"
            stroke="#75849B"
            tick={{ fill: '#75849B', fontSize: 11 }}
            tickLine={{ stroke: '#243249' }}
          />
          <YAxis
            stroke="#75849B"
            tick={{ fill: '#75849B', fontSize: 11 }}
            tickLine={{ stroke: '#243249' }}
            unit="°C"
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTempTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: 12 }}
            iconType="circle"
          />
          <Line
            type="monotone"
            dataKey="panel1C"
            name="Panel 1 (DS18B20)"
            stroke="#38BDF8"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: '#0B1120', strokeWidth: 2 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="panel2C"
            name="Panel 2 (DS18B20)"
            stroke="#4ADE80"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: '#0B1120', strokeWidth: 2 }}
            connectNulls={false}
          />
          {showAmbient && (
            <Line
              type="monotone"
              dataKey="ambientC"
              name="Ambient (DHT11)"
              stroke="#FBBF24"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
              activeDot={{ r: 4, stroke: '#0B1120', strokeWidth: 2 }}
              connectNulls={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
