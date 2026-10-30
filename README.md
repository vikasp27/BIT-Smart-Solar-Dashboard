# BIT Smart Solar Panel Performance Monitoring Platform (BIT Solar Monitor)

A responsive, production-ready web telemetry dashboard for the **BIT Smart Solar Panel Performance Monitoring Platform**. This dashboard connects to Google Firebase Realtime Database in real time to visualize live and historical telemetry captured by an ESP32 microcontroller connected to two series-connected solar panels, digital temperature sensors, light sensors, an accelerometer, and safety limit switches.

---

## 1. Project Overview

The **BIT Solar Monitor** dashboard provides an engineering-grade interface for monitoring, diagnosing, and recording the physical and electrical performance of a dual-panel solar array.

### Monitored Hardware:
* **Microcontroller:** ESP32 Dev Module
* **Panels:** Two solar panels connected in series
* **Voltage Sensing:** Calibrated voltage divider circuits (GPIO 34 for Panel 1; GPIO 35 for Series Total)
* **Temperature Sensors:** Two Maxim DS18B20 1-Wire sensors (GPIO 16 & GPIO 17) for surface panel temperature
* **Ambient Sensor:** DHT11 sensor (GPIO 4) measuring ambient room/outdoor temperature and relative humidity (% RH)
* **Light Intensity:** Two Light Dependent Resistors (LDR 1 on GPIO 32, LDR 2 on GPIO 33) measuring relative light incident on each panel
* **Tilt & Alignment:** ADXL345 3-Axis Digital I2C Accelerometer (SDA = GPIO 21, SCL = GPIO 22) monitoring angular deflection and movement
* **Physical Security:** Two mechanical limit switches (GPIO 18 & GPIO 19 with internal `INPUT_PULLUP` circuitry)
* **Acoustic Indicator:** On-board Piezo Buzzer (GPIO 25) driven by hardware safety thresholds

---

## 2. Technology Stack

* **Frontend Framework:** React 18.2
* **Build Tool & Dev Server:** Vite 5.1
* **Language:** JavaScript (ESNext, React JSX)
* **Styling:** Standard CSS3 (Custom design system based on 8px spacing, CSS variables, dark theme)
* **Routing:** React Router v6.22 (Client-side routing across 8 dedicated pages)
* **Data Visualization & Charts:** Recharts 2.12 (Responsive line charts, dual-axis environmental chart)
* **Iconography:** Lucide React
* **Backend / Database:** Official Firebase Web SDK (Realtime Database & Authentication)

---

## 3. Project Directory Structure

```
├── .env.example                     # Template for environment configuration
├── .gitignore                       # Git ignore list (protects .env and build artifacts)
├── index.html                       # HTML entry point (loads Inter font & viewport meta)
├── package.json                     # Dependencies and npm script definitions
├── vite.config.js                   # Vite configuration (manualChunks, aliases, port)
├── README.md                        # Complete engineering documentation
└── src/
    ├── main.jsx                     # React DOM root mounting and CSS imports
    ├── App.jsx                      # Router configuration (8 routes + fallback)
    ├── lib/
    │   └── firebase.js              # Modular Firebase app, DB, and Auth initialization
    ├── services/
    │   └── solarDataService.js      # /BIT_Solar/current & /BIT_Solar/history listeners
    ├── hooks/
    │   ├── useSolarData.js          # Live telemetry hook (.info/connected + freshness)
    │   └── useSolarHistory.js       # Historical data query and time filtering hook
    ├── utils/
    │   ├── formatters.js            # Tabular formatters, units, and sentinel sanitizers
    │   ├── dataNormalization.js    # Schema mapping, boolean parsing, push ID decoders
    │   └── historyHelpers.js        # Time-range filtering, stats calculations, CSV export
    ├── styles/
    │   ├── variables.css            # Exact design tokens (colors, radii, spacing)
    │   ├── global.css               # Typography, CSS reset, tabular numbers
    │   ├── layout.css               # Sidebar, Topbar, content grid, mobile drawer
    │   ├── components.css           # Cards, status badges, alert banners, tables
    │   └── charts.css               # Dark theme chart tooltips, legends, axis styles
    ├── components/
    │   ├── auth/
    │   │   └── AuthModal.jsx        # Firebase email/password authentication modal
    │   ├── layout/
    │   │   ├── AppLayout.jsx        # Main application layout wrapper
    │   │   ├── Sidebar.jsx          # Desktop left navigation (expanded/collapsed)
    │   │   ├── Topbar.jsx           # Top header bar (statuses, clock, alerts, auth)
    │   │   └── MobileNavigation.jsx # Responsive slide-over drawer for mobile devices
    │   ├── cards/
    │   │   ├── MetricCard.jsx       # Standard KPI metric card
    │   │   └── PanelCard.jsx        # Dual-panel inspection card
    │   ├── charts/
    │   │   ├── VoltageChart.jsx     # Panel 1, Panel 2, and Total voltage line chart
    │   │   ├── TemperatureChart.jsx # DS18B20 #1, #2, and DHT11 ambient chart
    │   │   ├── LightChart.jsx       # LDR 1 & 2 raw ADC timeline
    │   │   ├── TiltChart.jsx        # ADXL345 deviation angle and 3-axis acceleration
    │   │   └── DualEnvironmentChart.jsx # Dual-axis temperature & relative humidity
    │   ├── alerts/
    │   │   ├── AlertBanner.jsx      # Reusable status and warning banner
    │   │   └── NotificationPanel.jsx # Dropdown panel with deduplicated alerts
    │   ├── tables/
    │   │   └── HistoryTable.jsx     # Paginated historical records table
    │   └── common/
    │       ├── StatusBadge.jsx      # Normal / Warning / Critical / Info / Neutral badges
    │       ├── LoadingState.jsx     # Skeleton loading state
    │       ├── EmptyState.jsx       # Graceful empty state indicator
    │       └── ErrorState.jsx       # Error and permission-denied recovery component
    └── pages/
        ├── Overview.jsx             # Page 1: System overview and live KPI cards
        ├── SolarPanels.jsx          # Page 2: Panel voltages, temps, and comparison
        ├── LightShading.jsx         # Page 3: LDR readings, paired index, shading
        ├── Environment.jsx          # Page 4: Ambient metrics, weather context, alerts
        ├── PerformanceHistory.jsx   # Page 5: Range filters, analytics, log table, CSV
        ├── TiltOrientation.jsx      # Page 6: ADXL345 2D orientation gauge & vectors
        ├── Security.jsx             # Page 7: Limit switch states and alarm subsystem
        └── SystemStatus.jsx         # Page 8: IoT diagnostic console & sensor health
```

---

## 4. System Requirements

* **Node.js:** v18.16.0 or higher (compatible with Node 18, Node 20, and Node 22)
* **npm:** v9.0.0 or higher
* **Modern Web Browser:** Google Chrome, Mozilla Firefox, Microsoft Edge, or Safari with ECMAScript 2020+ support.

---

## 5. Installation and Setup

### Step 1: Install Dependencies
Open a terminal in the project directory and install the required packages:

```bash
npm install
```

### Step 2: Configure Firebase Environment Variables
1. Copy `.env.example` to create `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` in your editor and enter your Firebase Web configuration:
   ```env
   VITE_FIREBASE_API_KEY=YOUR_FIREBASE_WEB_API_KEY
   VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
   VITE_FIREBASE_DATABASE_URL=https://YOUR_PROJECT-default-rtdb.REGION.firebasedatabase.app
   VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
   VITE_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
   VITE_FIREBASE_APP_ID=YOUR_FIREBASE_APP_ID

   # Optional threshold configurations
   VITE_DATA_FRESHNESS_THRESHOLD_SEC=60
   VITE_LOW_VOLTAGE_THRESHOLD_V=2.0
   ```

> **Note:** `.env` is ignored by Git to prevent private project configurations from being committed to version control.

---

## 6. How to Obtain Firebase Web Configuration Values

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Select your project (e.g. `bit-smart-solar-monitor`).
3. Click the **Settings (Gear Icon)** in the top-left sidebar -> **Project settings**.
4. In the **General** tab, scroll down to the **Your apps** section.
5. If you have not created a Web App yet, click the **Web icon (`</>`)**, enter `BIT Solar Web Dashboard`, and click **Register app**.
6. Under **Firebase SDK snippet**, choose **Config** to view the configuration object:
   * `apiKey`
   * `authDomain`
   * `databaseURL` (Found in Firebase Console -> Realtime Database)
   * `projectId`
   * `storageBucket`
   * `messagingSenderId`
   * `appId`

---

## 7. Running the Dashboard

### Start Vite Development Server:
```bash
npm run dev
```
The server will start at `http://localhost:3000` (or the next available port). Open this URL in your browser to view the dashboard with instant Hot Module Replacement (HMR).

### Build for Production:
```bash
npm run build
```
This compiles the application into optimized static assets in the `dist/` directory using Rollup and code-splitting.

### Preview Production Build:
```bash
npm run preview
```
Runs a local web server serving the compiled production assets from `dist/`.

---

## 8. Firebase Database Paths and Data Schema

The dashboard communicates with Firebase Realtime Database over WebSocket via the following exact paths:

### Live Path: `/BIT_Solar/current`
Contains the live telemetry snapshot uploaded by the ESP32 every 10 seconds:
```json
{
  "device": {
    "online": true,
    "uptimeSeconds": 1420,
    "wifiRssiDbm": -62,
    "firebaseStatus": "CONNECTED"
  },
  "voltage": {
    "panel1V": 5.420,
    "panel2V": 5.380,
    "totalV": 10.800
  },
  "temperature": {
    "panel1C": 38.5,
    "panel2C": 37.8,
    "ambientC": 31.2,
    "status": "BOTH PANELS NORMAL"
  },
  "environment": {
    "humidityRH": 54.0
  },
  "light": {
    "ldr1Adc": 2450,
    "ldr2Adc": 2410
  },
  "tilt": {
    "accelerationX": 0.12,
    "accelerationY": 0.05,
    "accelerationZ": 9.78,
    "deviationDegrees": 1.4,
    "trackerStatus": "NORMAL"
  },
  "security": {
    "limitSwitch1Open": false,
    "limitSwitch2Open": false,
    "status": "SECURE"
  },
  "alerts": {
    "environment": "No dust/shading/rain-like condition detected",
    "updatedAtUptimeSeconds": 1420
  },
  "availability": {
    "currentPowerAvailable": false,
    "currentPowerNote": "INA219 not connected"
  }
}
```

### History Path: `/BIT_Solar/history`
Records are pushed via `push()` every 60 seconds by the ESP32. Keys are standard push IDs (e.g. `-Oabcdef...`).
The dashboard automatically decodes the embedded 48-bit timestamp from the push ID when explicit timestamp fields are not provided.

---

## 9. Firebase Security Rules & Authentication

### Default Security Rule Setup:
Depending on your Firebase configuration, your Realtime Database rules in Firebase Console -> Realtime Database -> Rules may look like:

**Option A (Authenticated Access):**
```json
{
  "rules": {
    "BIT_Solar": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```
* If authentication is required, click the **Sign In** button in the topbar or on the **Permission Denied** error card.
* Enter your Firebase Auth email and password (e.g. the user account registered in your Firebase Console).
* The dashboard uses the official Firebase Auth SDK (`signInWithEmailAndPassword`) to authenticate and stream data in real time.

**Option B (Public Read for Demonstration):**
```json
{
  "rules": {
    "BIT_Solar": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```
* If `.read` is set to `true`, the dashboard will connect immediately upon loading without requiring manual sign-in.

---

## 10. Hardware Transparency & Project Scope Rules

To ensure academic and engineering integrity, the platform enforces strict presentation rules:

1. **Current and Power Measurements Unavailable:**
   The INA219 digital current sensor is not physically connected. Consequently, current (A), wattage (W), and power conversion efficiency are marked as **Unavailable** (`N/A`) throughout the dashboard. The application never computes electrical power from voltage alone without an actual current measurement.
2. **Tilt Monitoring vs. Automatic Tracking:**
   The ADXL345 accelerometer measures angular deflection relative to a baseline reference. The platform does not possess motorized tracking actuators; therefore, the dashboard describes this subsystem as **Tilt & Orientation Monitoring**, never claiming automatic solar tracking.
3. **Environmental Heuristic Indicators:**
   The DHT11 sensor measures relative humidity and ambient temperature; LDRs measure relative photo-conductive resistance. Cautious language (e.g. *Possible rain-like environmental change* or *Possible shading*) is strictly maintained rather than declaring physical weather events as definitive facts.
4. **Data Freshness Triangulation:**
   The dashboard triangulates three independent indicators:
   * **Device State:** Microcontroller heartbeat reported in `device.online`
   * **Network Socket:** Active WebSocket connection reported by Firebase `.info/connected`
   * **Payload Age:** Elapsed time since the last packet was received (flagged as stale if >60s).

---

## 11. Troubleshooting Guide

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`Permission denied` (HTTP 401)** | Firebase Database rules require authenticated user session (`auth != null`). | Click **Sign In** in the topbar and authenticate using your registered Firebase Auth user credentials. Alternatively, update database rules in Firebase Console. |
| **`Firebase Disconnected` in topbar** | Internet connection is offline or database URL in `.env` is incorrect. | Verify `VITE_FIREBASE_DATABASE_URL` in `.env` and click **Retry** in the topbar. |
| **Values display `N/A`** | Sensor disconnected from ESP32 or outside calibration range. | The dashboard correctly shows `N/A` instead of fabricating data or replacing missing readings with zero. Check sensor wiring on the ESP32. |
| **Device Online badge is red** | ESP32 is powered off or Wi-Fi disconnected. | Verify that the ESP32 is powered on and connected to your local 2.4 GHz Wi-Fi hotspot. Check the Serial Monitor at 115200 baud. |

---

## 12. Deployment

To deploy the production build to Firebase Hosting:

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
2. Log in and initialize:
   ```bash
   firebase login
   firebase init hosting
   ```
   * Select `dist` as the public directory.
   * Configure as a single-page app: **Yes**.
3. Deploy:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```
The dashboard is also fully compatible with Vercel, Netlify, Cloudflare Pages, or any standard static web host.
