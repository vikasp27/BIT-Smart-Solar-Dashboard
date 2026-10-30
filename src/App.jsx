import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Overview from './pages/Overview';
import SolarPanels from './pages/SolarPanels';
import LightShading from './pages/LightShading';
import Environment from './pages/Environment';
import PerformanceHistory from './pages/PerformanceHistory';
import TiltOrientation from './pages/TiltOrientation';
import Security from './pages/Security';
import SystemStatus from './pages/SystemStatus';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Overview />} />
          <Route path="solar-panels" element={<SolarPanels />} />
          <Route path="light-shading" element={<LightShading />} />
          <Route path="environment" element={<Environment />} />
          <Route path="performance-history" element={<PerformanceHistory />} />
          <Route path="tilt-orientation" element={<TiltOrientation />} />
          <Route path="security" element={<Security />} />
          <Route path="system-status" element={<SystemStatus />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
