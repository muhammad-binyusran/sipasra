import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Report, User } from './types';
import { MOCK_REPORTS, MOCK_USERS } from './mockData';

interface AppState {
  currentUser: User | null;
  reports: Report[];
  users: User[];
  login: (userId: string) => void;
  logout: () => void;
  addReport: (report: Omit<Report, 'id' | 'tanggalLapor' | 'status'>) => void;
  updateReportStatus: (id: string, status: Report['status'], teknisiId?: string, namaTeknisi?: string) => void;
  deleteReport: (id: string) => void;
  assignReport: (id: string, teknisiId: string, namaTeknisi: string) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('stiba_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [reports, setReports] = useState<Report[]>(() => {
    const saved = localStorage.getItem('stiba_reports');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return MOCK_REPORTS;
      }
    }
    return MOCK_REPORTS;
  });

  const [users] = useState<User[]>(MOCK_USERS);

  useEffect(() => {
    localStorage.setItem('stiba_reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('stiba_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('stiba_user');
    }
  }, [currentUser]);

  const login = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addReport = (reportData: Omit<Report, 'id' | 'tanggalLapor' | 'status'>) => {
    const timestamp = new Date().toISOString();
    const newReport: Report = {
      ...reportData,
      id: `REP-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      tanggalLapor: timestamp,
      status: 'MENUNGGU',
      logs: [{ status: 'MENUNGGU', timestamp, by: reportData.namaPelapor }]
    };
    setReports((prev) => [newReport, ...prev]);
  };

  const deleteReport = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  const updateReportStatus = (id: string, status: Report['status'], teknisiId?: string, namaTeknisi?: string) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const timestamp = new Date().toISOString();
          const updated = { ...r, status };
          if (teknisiId) updated.teknisiId = teknisiId;
          if (namaTeknisi) updated.namaTeknisi = namaTeknisi;
          if (status === 'SELESAI') updated.tanggalSelesai = timestamp;
          
          const newLog = { status, timestamp, by: namaTeknisi || 'Sistem' };
          updated.logs = r.logs ? [...r.logs, newLog] : [newLog];
          
          return updated;
        }
        return r;
      })
    );
  };

  const assignReport = (id: string, teknisiId: string, namaTeknisi: string) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const timestamp = new Date().toISOString();
          const updated = { ...r, teknisiId, namaTeknisi };
          
          const newLog = { status: r.status, timestamp, by: `Ditugaskan ke ${namaTeknisi}` };
          updated.logs = r.logs ? [...r.logs, newLog] : [newLog];
          
          return updated;
        }
        return r;
      })
    );
  };

  return (
    <AppContext.Provider value={{ currentUser, reports, users, login, logout, addReport, updateReportStatus, deleteReport, assignReport }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
