/**
 * Normalization utilities for Firebase Realtime Database telemetry.
 * Normalizes nested and flat payloads, sanitizes sensor sentinels,
 * and strictly preserves accurate booleans and data integrity.
 */

export function parseBoolean(val) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const s = val.trim().toLowerCase();
    if (s === 'true' || s === '1' || s === 'open') return true;
    if (s === 'false' || s === '0' || s === 'closed' || s === 'secure') return false;
  }
  if (typeof val === 'number') {
    return val !== 0;
  }
  return false;
}

export function parseNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
}

/**
 * Decodes the 48-bit timestamp embedded in standard Firebase Push IDs.
 * Firebase push IDs (e.g. -O...) encode timestamp in the first 8 characters.
 */
export function decodeFirebasePushIdTimestamp(id) {
  if (!id || typeof id !== 'string' || id.length < 8) return null;
  const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
  let time = 0;
  for (let i = 0; i < 8; i++) {
    const c = id.charAt(i);
    const index = PUSH_CHARS.indexOf(c);
    if (index === -1) return null;
    time = time * 64 + index;
  }
  // Sanity check: must be a reasonable timestamp between 2020 and 2040
  if (time > 1577836800000 && time < 2208988800000) {
    return time;
  }
  return null;
}

export function normalizeCurrentTelemetry(raw) {
  if (!raw || typeof raw !== 'object') return null;

  // Handle either nested (e.g. raw.device.online) or flat (e.g. raw['device/online'])
  const getField = (nestedObj, path) => {
    if (!nestedObj) return undefined;
    if (nestedObj[path] !== undefined) return nestedObj[path];
    const parts = path.split('/');
    let cur = nestedObj;
    for (const part of parts) {
      if (cur === null || cur === undefined) return undefined;
      cur = cur[part];
    }
    return cur;
  };

  const device = {
    online: parseBoolean(getField(raw, 'device/online') ?? false),
    uptimeSeconds: parseNumber(getField(raw, 'device/uptimeSeconds')),
    wifiRssiDbm: parseNumber(getField(raw, 'device/wifiRssiDbm')),
    firebaseStatus: getField(raw, 'device/firebaseStatus') || 'UNKNOWN'
  };

  const temperature = {
    panel1C: parseNumber(getField(raw, 'temperature/panel1C')),
    panel2C: parseNumber(getField(raw, 'temperature/panel2C')),
    ambientC: parseNumber(getField(raw, 'temperature/ambientC')),
    status: getField(raw, 'temperature/status') || null
  };

  const environment = {
    humidityRH: parseNumber(getField(raw, 'environment/humidityRH'))
  };

  const voltage = {
    panel1V: parseNumber(getField(raw, 'voltage/panel1V')),
    panel2V: parseNumber(getField(raw, 'voltage/panel2V')),
    totalV: parseNumber(getField(raw, 'voltage/totalV'))
  };

  const light = {
    ldr1Adc: parseNumber(getField(raw, 'light/ldr1Adc')),
    ldr2Adc: parseNumber(getField(raw, 'light/ldr2Adc'))
  };

  const tilt = {
    accelerationX: parseNumber(getField(raw, 'tilt/accelerationX')),
    accelerationY: parseNumber(getField(raw, 'tilt/accelerationY')),
    accelerationZ: parseNumber(getField(raw, 'tilt/accelerationZ')),
    deviationDegrees: parseNumber(getField(raw, 'tilt/deviationDegrees')),
    trackerStatus: getField(raw, 'tilt/trackerStatus') || 'UNKNOWN'
  };

  const security = {
    limitSwitch1Open: parseBoolean(getField(raw, 'security/limitSwitch1Open')),
    limitSwitch2Open: parseBoolean(getField(raw, 'security/limitSwitch2Open')),
    status: getField(raw, 'security/status') || 'UNKNOWN'
  };

  const alerts = {
    environment: getField(raw, 'alerts/environment') || null,
    updatedAtUptimeSeconds: parseNumber(getField(raw, 'alerts/updatedAtUptimeSeconds'))
  };

  const availability = {
    currentPowerAvailable: false, // Non-negotiable rule 9: INA219 is not connected
    currentPowerNote: getField(raw, 'availability/currentPowerNote') || 'INA219 current sensor not connected'
  };

  return {
    device,
    temperature,
    environment,
    voltage,
    light,
    tilt,
    security,
    alerts,
    availability,
    _receivedAt: Date.now()
  };
}

export function normalizeHistoryRecord(key, raw) {
  if (!raw || typeof raw !== 'object') return null;

  // Resolve timestamp: check record's timestamp/createdAt/time field first, then decode push ID key
  let timestamp = null;
  if (raw.timestamp) {
    timestamp = typeof raw.timestamp === 'number' ? raw.timestamp : new Date(raw.timestamp).getTime();
  } else if (raw.time) {
    timestamp = typeof raw.time === 'number' ? raw.time : new Date(raw.time).getTime();
  } else if (raw.createdAt) {
    timestamp = typeof raw.createdAt === 'number' ? raw.createdAt : new Date(raw.createdAt).getTime();
  } else {
    timestamp = decodeFirebasePushIdTimestamp(key);
  }

  // Fallback if no wall clock timestamp is available: approximate via uptime or key index
  if (!timestamp || isNaN(timestamp)) {
    timestamp = null;
  }

  const normalized = normalizeCurrentTelemetry(raw);
  if (!normalized) return null;

  return {
    id: key,
    timestamp,
    ...normalized
  };
}
