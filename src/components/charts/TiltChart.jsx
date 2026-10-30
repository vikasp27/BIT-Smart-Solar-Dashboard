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

function CustomTiltTooltip({ active, payload, label }) {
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
              ? `${entry.value.toFixed(2)} ${entry.unit || ''}`
              : 'N/A'}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function TiltChart({ records = [], height = 320, mode = 'deviation' }) {
  if (!records || records.length === 0) {
    return <EmptyState title="No Historical Tilt Records" description="No ADXL345 records found in /BIT_Solar/history for this period." minHeight={height} />;
  }

  const chartData = records.map((r, i) => {
    const timeLabel = r.timestamp ? formatTimeShort(r.timestamp) : `Pt #${i + 1}`;
    const dev = (r.tilt && isAvailable(r.tilt.deviationDegrees)) ? r.tilt.deviationDegrees : null;
    const ax = (r.tilt && isAvailable(r.tilt.accelerationX)) ? r.tilt.accelerationX : null;
    const ay = (r.tilt && isAvailable(r.tilt.accelerationY)) ? r.tilt.accelerationY : null;
    const az = (r.tilt && isAvailable(r.tilt.accelerationZ)) ? r.tilt.accelerationZ : null;

    return {
      time: timeLabel,
      timestamp: r.timestamp,
      deviation: dev,
      accelX: ax,
      accelY: ay,
      accelZ: az
    };
  });

  if (mode === 'acceleration') {
    return (
      <div className="chart-container-inner" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="#1E2A3D" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" stroke="#75849B" tick={{ fill: '#75849B', fontSize: 11 }} />
            <YAxis stroke="#75849B" tick={{ fill: '#75849B', fontSize: 11 }} unit=" m/s²" />
            <Tooltip content={<CustomTiltTooltip />} />
            <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 12 }} iconType="circle" />
            <Line type="monotone" dataKey="accelX" name="Accel X" unit="m/s²" stroke="#38BDF8" strokeWidth={2} dot={false} connectNulls={false} />
            <Line type="monotone" dataKey="accelY" name="Accel Y" unit="m/s²" stroke="#4ADE80" strokeWidth={2} dot={false} connectNulls={false} />
            <Line type="monotone" dataKey="accelZ" name="Accel Z" unit="m/s²" stroke="#FBBF24" strokeWidth={2} dot={false} connectNulls={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="chart-container-inner" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="#1E2A3D" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="time" stroke="#75849B" tick={{ fill: '#75849B', fontSize: 11 }} />
          <YAxis stroke="#75849B" tick={{ fill: '#75849B', fontSize: 11 }} unit="°" domain={[0, 'auto']} />
          <Tooltip content={<CustomTiltTooltip />} />
          <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 12 }} iconType="circle" />
          <Line
            type="monotone"
            dataKey="deviation"
            name="Tilt Deviation"
            unit="°"
            stroke="#F87171"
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
