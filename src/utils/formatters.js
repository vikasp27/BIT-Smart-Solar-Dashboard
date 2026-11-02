/**
 * Formatter utilities for BIT Solar Monitor.
 * Adheres strictly to project rules:
 * - Missing/invalid data displays 'N/A' or 'Not available'.
 * - Missing values are NEVER silently replaced with 0.
 * - Negative sentinel values from ESP32 (-999, -1, etc.) are treated as unavailable.
 */

export function isAvailable(val) {
  if (val === null || val === undefined || val === '' || Number.isNaN(val)) {
    return false;
  }
  // ESP32 sentinels for disconnected/invalid sensors
  if (typeof val === 'number') {
    if (val === -999 || val <= -100) return false;
  }
  return true;
}

export function formatVoltage(val, precision = 3) {
  if (!isAvailable(val) || val < 0) {
    return { value: 'N/A', unit: 'V', full: 'N/A' };
  }
  const formatted = Number(val).toFixed(precision);
  return { value: formatted, unit: 'V', full: `${formatted} V` };
}

export function formatCurrent(valA, valMA, isCurrentPowerAvailable = true, precision = 3) {
  if (isCurrentPowerAvailable === false || !isAvailable(valA)) {
    return { value: 'Unavailable', unit: '', full: 'Unavailable', subValue: null };
  }
  const formatted = Number(valA).toFixed(precision);
  const sub = isAvailable(valMA)
    ? `${Number(valMA).toFixed(1)} mA`
    : `${(Number(valA) * 1000).toFixed(1)} mA`;
  return { value: formatted, unit: 'A', full: `${formatted} A`, subValue: sub };
}

export function formatPower(valW, valMW, isCurrentPowerAvailable = true, precision = 2) {
  if (isCurrentPowerAvailable === false || !isAvailable(valW)) {
    return { value: 'Unavailable', unit: '', full: 'Unavailable', subValue: null };
  }
  const formatted = Number(valW).toFixed(precision);
  const sub = isAvailable(valMW)
    ? `${Number(valMW).toFixed(0)} mW`
    : `${(Number(valW) * 1000).toFixed(0)} mW`;
  return { value: formatted, unit: 'W', full: `${formatted} W`, subValue: sub };
}

export function formatTemperature(val, precision = 1) {
  if (!isAvailable(val) || val <= -55 || val > 125) {
    return { value: 'N/A', unit: '°C', full: 'N/A' };
  }
  const formatted = Number(val).toFixed(precision);
  return { value: formatted, unit: '°C', full: `${formatted} °C` };
}

export function formatHumidity(val, precision = 1) {
  if (!isAvailable(val) || val < 0 || val > 100) {
    return { value: 'N/A', unit: '% RH', full: 'N/A' };
  }
  const formatted = Number(val).toFixed(precision);
  return { value: formatted, unit: '% RH', full: `${formatted} % RH` };
}

export function formatAdc(val) {
  if (!isAvailable(val) || val < 0) {
    return { value: 'N/A', unit: 'ADC', full: 'N/A' };
  }
  const formatted = Math.round(Number(val)).toString();
  return { value: formatted, unit: 'ADC', full: formatted };
}

export function formatAcceleration(val, precision = 2) {
  if (!isAvailable(val)) {
    return { value: 'N/A', unit: 'm/s²', full: 'N/A' };
  }
  const formatted = Number(val).toFixed(precision);
  return { value: formatted, unit: 'm/s²', full: `${formatted} m/s²` };
}

export function formatDeviation(val, precision = 2) {
  if (!isAvailable(val) || val < 0) {
    return { value: 'N/A', unit: '°', full: 'N/A' };
  }
  const formatted = Number(val).toFixed(precision);
  return { value: formatted, unit: '°', full: `${formatted}°` };
}

export function formatRssi(val) {
  if (!isAvailable(val) || val <= -900) {
    return { value: 'N/A', unit: 'dBm', full: 'N/A' };
  }
  const formatted = Math.round(Number(val)).toString();
  return { value: formatted, unit: 'dBm', full: `${formatted} dBm` };
}

export function formatUptime(seconds) {
  if (!isAvailable(seconds) || seconds < 0) {
    return 'N/A';
  }
  const s = Math.floor(seconds);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const remainingSecs = s % 60;

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${remainingSecs}s`;
  if (minutes > 0) return `${minutes}m ${remainingSecs}s`;
  return `${remainingSecs}s`;
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return 'N/A';
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return 'N/A';
    return d.toLocaleString();
  } catch {
    return 'N/A';
  }
}

export function formatTimeShort(timestamp) {
  if (!timestamp) return '--:--';
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return '--:--';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '--:--';
  }
}
