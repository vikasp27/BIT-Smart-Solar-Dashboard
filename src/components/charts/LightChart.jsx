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

function CustomLightTooltip({ active, payload, label }) {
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
            {typeof entry.value === 'number' ? `${Math.round(entry.value)} ADC` : 'N/A'}
          </span>
        </div>
      ))}
      <p style={{ marginTop: 6, fontSize: 10, color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: 4 }}>
        *Raw 12-bit ADC values (0–4095). Relative illumination index, not calibrated lux.
      </p>
    </div>
  );
}

export default function LightChart({ records = [], height = 320 }) {
  if (!records || records.length === 0) {
    return <EmptyState title="No Historical Light Records" description="No LDR readings recorded in /BIT_Solar/history for this period." minHeight={height} />;
  }

  const chartData = records.map((r, i) => {
    const timeLabel = r.timestamp ? formatTimeShort(r.timestamp) : `Pt #${i + 1}`;
    const l1 = (r.light && isAvailable(r.light.ldr1Adc) && r.light.ldr1Adc >= 0) ? r.light.ldr1Adc : null;
    const l2 = (r.light && isAvailable(r.light.ldr2Adc) && r.light.ldr2Adc >= 0) ? r.light.ldr2Adc : null;

    return {
      time: timeLabel,
      timestamp: r.timestamp,
      ldr1Adc: l1,
      ldr2Adc: l2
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
            domain={[0, 4095]}
            unit=" ADC"
          />
          <Tooltip content={<CustomLightTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: 12 }}
            iconType="circle"
          />
          <Line
            type="monotone"
            dataKey="ldr1Adc"
            name="LDR 1 Raw ADC"
            stroke="#FBBF24"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: '#0B1120', strokeWidth: 2 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="ldr2Adc"
            name="LDR 2 Raw ADC"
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
