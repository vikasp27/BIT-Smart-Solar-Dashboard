import React, { useState } from 'react';
import { RefreshCw, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react';
import {
  formatVoltage,
  formatTemperature,
  formatHumidity,
  formatAdc,
  formatDeviation,
  formatTimestamp,
  isAvailable
} from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import { exportRecordsToCsv } from '../../utils/historyHelpers';

export default function HistoryTable({
  records = [],
  loading = false,
  onRefresh = null
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [exportNotice, setExportNotice] = useState(null);

  if (!records || records.length === 0) {
    return (
      <EmptyState
        title="No History Records Found"
        description="Firebase path /BIT_Solar/history contains no historical records yet."
        actionButton={
          onRefresh && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRefresh}>
              <RefreshCw size={13} />
              <span>Refresh Records</span>
            </button>
          )
        }
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const currentRecords = records.slice(startIndex, startIndex + pageSize);

  const handleExport = () => {
    const res = exportRecordsToCsv(records);
    if (res.success) {
      setExportNotice(`Exported ${res.count} records successfully.`);
      setTimeout(() => setExportNotice(null), 4000);
    } else {
      setExportNotice(res.message);
      setTimeout(() => setExportNotice(null), 4000);
    }
  };

  const getSecurityBadgeType = (status) => {
    if (!status) return 'neutral';
    const s = String(status).toUpperCase();
    if (s.includes('SECURE')) return 'normal';
    if (s.includes('OPEN')) return 'critical';
    return 'neutral';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      {/* Table Action Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Total Records: <strong style={{ color: 'var(--text-primary)' }}>{records.length}</strong>
          </span>
          {exportNotice && (
            <span style={{ fontSize: 12, color: 'var(--solar-green-light)', fontWeight: 500 }}>
              {exportNotice}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExport}
            title="Export currently loaded records as CSV"
          >
            <FileSpreadsheet size={14} color="#38BDF8" />
            <span>Export CSV</span>
          </button>

          {onRefresh && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRefresh}
              disabled={loading}
              title="Refresh Firebase records"
            >
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
          )}

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-standard)',
              color: 'var(--text-primary)',
              borderRadius: 6,
              padding: '4px 8px',
              fontSize: 12
            }}
          >
            <option value={10}>10 per page</option>
            <option value={15}>15 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>
      </div>

      {/* Responsive Data Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Timestamp (Local)</th>
              <th>Panel 1 V</th>
              <th>Panel 2 V</th>
              <th>Total V</th>
              <th>Panel 1 °C</th>
              <th>Panel 2 °C</th>
              <th>Ambient °C</th>
              <th>Humidity</th>
              <th>LDR 1</th>
              <th>LDR 2</th>
              <th>Tilt Dev.</th>
              <th>Security</th>
            </tr>
          </thead>
          <tbody>
            {currentRecords.map((r, idx) => {
              const p1v = formatVoltage(r.voltage?.panel1V);
              const p2v = formatVoltage(r.voltage?.panel2V);
              const totv = formatVoltage(r.voltage?.totalV);
              const p1t = formatTemperature(r.temperature?.panel1C);
              const p2t = formatTemperature(r.temperature?.panel2C);
              const ambt = formatTemperature(r.temperature?.ambientC);
              const hum = formatHumidity(r.environment?.humidityRH);
              const ldr1 = formatAdc(r.light?.ldr1Adc);
              const ldr2 = formatAdc(r.light?.ldr2Adc);
              const tDev = formatDeviation(r.tilt?.deviationDegrees);
              const secStat = r.security?.status || 'N/A';

              return (
                <tr key={r.id || `row-${idx}`}>
                  <td className="font-mono" style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    {formatTimestamp(r.timestamp)}
                  </td>
                  <td>{p1v.full}</td>
                  <td>{p2v.full}</td>
                  <td style={{ fontWeight: 600, color: 'var(--solar-green-light)' }}>{totv.full}</td>
                  <td>{p1t.full}</td>
                  <td>{p2t.full}</td>
                  <td>{ambt.full}</td>
                  <td>{hum.full}</td>
                  <td>{ldr1.full}</td>
                  <td>{ldr2.full}</td>
                  <td>{tDev.full}</td>
                  <td>
                    <StatusBadge type={getSecurityBadgeType(secStat)} label={secStat} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="table-pagination">
        <span>
          Showing page {currentPage} of {totalPages} ({records.length} total entries)
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={14} />
          </button>
          <span style={{ fontSize: 12, fontWeight: 600, padding: '0 6px' }}>{currentPage}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
        *Timestamps are rendered in browser local timezone ({Intl.DateTimeFormat().resolvedOptions().timeZone}). Push keys with embedded 48-bit timestamps are automatically decoded when explicit timestamp fields are absent.
      </p>
    </div>
  );
}
