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

function CustomVoltageTooltip({ active, payload, label }) {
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
            {typeof entry.value === 'number' ? `${entry.value.toFixed(3)} V` : 'N/A'}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function VoltageChart({ records = [], height = 320 }) {
  if (!records || records.length === 0) {
    return <EmptyState title="No Historical Voltage Records" description="No voltage data is recorded in /BIT_Solar/history for this period." minHeight={height} />;
  }

  // Sanitize chart data: only plot non-negative valid numbers
  const chartData = records.map((r, i) => {
    const timeLabel = r.timestamp ? formatTimeShort(r.timestamp) : `Pt #${i + 1}`;
    const p1 = (r.voltage && isAvailable(r.voltage.panel1V) && r.voltage.panel1V >= 0) ? r.voltage.panel1V : null;
    const p2 = (r.voltage && isAvailable(r.voltage.panel2V) && r.voltage.panel2V >= 0) ? r.voltage.panel2V : null;
    const tot = (r.voltage && isAvailable(r.voltage.totalV) && r.voltage.totalV >= 0) ? r.voltage.totalV : null;

    return {
      time: timeLabel,
      timestamp: r.timestamp,
      panel1V: p1,
      panel2V: p2,
      totalV: tot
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
            unit="V"
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomVoltageTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: 12 }}
            iconType="circle"
          />
          <Line
            type="monotone"
            dataKey="panel1V"
            name="Panel 1 Voltage"
            stroke="#38BDF8"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: '#0B1120', strokeWidth: 2 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="panel2V"
            name="Panel 2 Voltage"
            stroke="#4ADE80"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: '#0B1120', strokeWidth: 2 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="totalV"
            name="Total Series Voltage"
            stroke="#FBBF24"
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
