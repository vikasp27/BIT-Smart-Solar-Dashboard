import { isAvailable } from './formatters';

export function filterHistoryByRange(records, rangeKey) {
  if (!records || !Array.isArray(records)) return [];
  if (rangeKey === 'all') return records;

  const now = Date.now();
  let durationMs = 0;

  switch (rangeKey) {
    case '1h':
      durationMs = 60 * 60 * 1000;
      break;
    case '6h':
      durationMs = 6 * 60 * 60 * 1000;
      break;
    case '24h':
      durationMs = 24 * 60 * 60 * 1000;
      break;
    case '7d':
      durationMs = 7 * 24 * 60 * 60 * 1000;
      break;
    default:
      return records;
  }

  const cutoff = now - durationMs;
  return records.filter((r) => {
    // If record has a valid timestamp, filter by it
    if (r.timestamp && typeof r.timestamp === 'number') {
      return r.timestamp >= cutoff;
    }
    // If no timestamp is present on the record, keep it so data is not hidden
    return true;
  });
}

export function calculateHistoryStats(records) {
  if (!records || records.length === 0) {
    return {
      latestTotalV: null,
      avgTotalV: null,
      maxTotalV: null,
      latestAmbientC: null,
      avgAmbientC: null,
      latestHumidity: null,
      count: 0
    };
  }

  // Sorted newest first or oldest first?
  // Let's assume records are passed; we inspect all valid entries
  const validTotalV = [];
  const validAmbientC = [];
  const validHumidity = [];

  for (const r of records) {
    if (r.voltage && isAvailable(r.voltage.totalV) && r.voltage.totalV >= 0) {
      validTotalV.push(r.voltage.totalV);
    }
    if (r.temperature && isAvailable(r.temperature.ambientC) && r.temperature.ambientC > -50) {
      validAmbientC.push(r.temperature.ambientC);
    }
    if (r.environment && isAvailable(r.environment.humidityRH) && r.environment.humidityRH >= 0) {
      validHumidity.push(r.environment.humidityRH);
    }
  }

  const latestRec = records[0]; // Assuming newest first
  const latestTotalV = (latestRec?.voltage && isAvailable(latestRec.voltage.totalV)) ? latestRec.voltage.totalV : null;
  const latestAmbientC = (latestRec?.temperature && isAvailable(latestRec.temperature.ambientC)) ? latestRec.temperature.ambientC : null;
  const latestHumidity = (latestRec?.environment && isAvailable(latestRec.environment.humidityRH)) ? latestRec.environment.humidityRH : null;

  const avgTotalV = validTotalV.length > 0 ? (validTotalV.reduce((a, b) => a + b, 0) / validTotalV.length) : null;
  const maxTotalV = validTotalV.length > 0 ? Math.max(...validTotalV) : null;
  const avgAmbientC = validAmbientC.length > 0 ? (validAmbientC.reduce((a, b) => a + b, 0) / validAmbientC.length) : null;

  return {
    latestTotalV,
    avgTotalV,
    maxTotalV,
    latestAmbientC,
    avgAmbientC,
    latestHumidity,
    count: records.length
  };
}

export function exportRecordsToCsv(records) {
  if (!records || records.length === 0) {
    return { success: false, message: 'No records available to export.' };
  }

  const headers = [
    'Timestamp',
    'Date Time (Local)',
    'Panel 1 Voltage (V)',
    'Panel 2 Voltage (V)',
    'Total Series Voltage (V)',
    'Panel 1 Temp (C)',
    'Panel 2 Temp (C)',
    'Ambient Temp (C)',
    'Humidity (% RH)',
    'LDR 1 ADC',
    'LDR 2 ADC',
    'Tilt Accel X (m/s2)',
    'Tilt Accel Y (m/s2)',
    'Tilt Accel Z (m/s2)',
    'Tilt Deviation (deg)',
    'Tilt Tracker Status',
    'Limit Switch 1',
    'Limit Switch 2',
    'Security Status',
    'Environment Alert'
  ];

  const escapeCsv = (str) => {
    if (str === null || str === undefined) return 'N/A';
    const s = String(str).replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows = records.map((r) => {
    const ts = r.timestamp || 'N/A';
    const localTime = r.timestamp ? new Date(r.timestamp).toLocaleString() : 'N/A';
    const p1v = isAvailable(r.voltage?.panel1V) ? r.voltage.panel1V : 'N/A';
    const p2v = isAvailable(r.voltage?.panel2V) ? r.voltage.panel2V : 'N/A';
    const totv = isAvailable(r.voltage?.totalV) ? r.voltage.totalV : 'N/A';
    const p1t = isAvailable(r.temperature?.panel1C) ? r.temperature.panel1C : 'N/A';
    const p2t = isAvailable(r.temperature?.panel2C) ? r.temperature.panel2C : 'N/A';
    const ambt = isAvailable(r.temperature?.ambientC) ? r.temperature.ambientC : 'N/A';
    const hum = isAvailable(r.environment?.humidityRH) ? r.environment.humidityRH : 'N/A';
    const ldr1 = isAvailable(r.light?.ldr1Adc) ? r.light.ldr1Adc : 'N/A';
    const ldr2 = isAvailable(r.light?.ldr2Adc) ? r.light.ldr2Adc : 'N/A';
    const ax = isAvailable(r.tilt?.accelerationX) ? r.tilt.accelerationX : 'N/A';
    const ay = isAvailable(r.tilt?.accelerationY) ? r.tilt.accelerationY : 'N/A';
    const az = isAvailable(r.tilt?.accelerationZ) ? r.tilt.accelerationZ : 'N/A';
    const tDev = isAvailable(r.tilt?.deviationDegrees) ? r.tilt.deviationDegrees : 'N/A';
    const tStat = r.tilt?.trackerStatus || 'N/A';
    const sw1 = r.security?.limitSwitch1Open ? 'OPEN' : 'CLOSED';
    const sw2 = r.security?.limitSwitch2Open ? 'OPEN' : 'CLOSED';
    const secStat = r.security?.status || 'N/A';
    const envAlert = r.alerts?.environment || 'N/A';

    return [
      ts,
      escapeCsv(localTime),
      p1v,
      p2v,
      totv,
      p1t,
      p2t,
      ambt,
      hum,
      ldr1,
      ldr2,
      ax,
      ay,
      az,
      tDev,
      escapeCsv(tStat),
      sw1,
      sw2,
      escapeCsv(secStat),
      escapeCsv(envAlert)
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `bit_solar_records_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { success: true, count: records.length };
}
