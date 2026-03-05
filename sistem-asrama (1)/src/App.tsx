/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './store';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import InputLaporan from './pages/InputLaporan';
import DataLaporan from './pages/DataLaporan';
import Statistik from './pages/Statistik';
import Teknisi from './pages/Teknisi';
import Pengaturan from './pages/Pengaturan';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="input" element={<InputLaporan />} />
            <Route path="laporan" element={<DataLaporan />} />
            <Route path="statistik" element={<Statistik />} />
            <Route path="teknisi" element={<Teknisi />} />
            <Route path="pengaturan" element={<Pengaturan />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
