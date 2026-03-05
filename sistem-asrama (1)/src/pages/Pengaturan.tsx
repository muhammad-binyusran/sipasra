import React, { useState } from 'react';
import { Save, Bell, Shield, Database, Download, CheckCircle } from 'lucide-react';
import { useAppContext } from '../store';
import { format } from 'date-fns';

export default function Pengaturan() {
  const { reports } = useAppContext();
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate saving settings
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1000);
  };

  const handleBackup = () => {
    setIsBackingUp(true);
    
    // Simulate a slight delay for UX
    setTimeout(() => {
      try {
        // Create CSV header
        const headers = ['ID Laporan', 'Tanggal Lapor', 'Nama Pelapor', 'No WA', 'Gedung/Asrama', 'Lantai/Ruang', 'Kategori', 'Jenis', 'Deskripsi', 'Status', 'Nama Teknisi/Petugas'];
        
        // Create CSV rows
        const csvRows = reports.map(report => {
          return [
            report.id,
            format(new Date(report.tanggalLapor), 'yyyy-MM-dd HH:mm:ss'),
            `"${report.namaPelapor}"`,
            `"${report.noWaPelapor}"`,
            `"${report.asrama}"`,
            `"${report.kamar}"`,
            report.kategori,
            `"${report.jenisKerusakan}"`,
            `"${report.deskripsi.replace(/"/g, '""')}"`, // Escape quotes in description
            report.status,
            `"${report.namaTeknisi || ''}"`
          ].join(',');
        });

        // Combine header and rows
        const csvContent = [headers.join(','), ...csvRows].join('\n');
        
        // Create a Blob and download link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Backup_Laporan_IAI_STIBA_${format(new Date(), 'yyyyMMdd_HHmmss')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setBackupSuccess(true);
        setTimeout(() => setBackupSuccess(false), 3000);
      } catch (error) {
        console.error("Failed to generate backup", error);
        alert("Gagal membuat file backup.");
      } finally {
        setIsBackingUp(false);
      }
    }, 800);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Pengaturan Sistem</h1>
        <p className="text-neutral-500 mt-1">Konfigurasi aplikasi manajemen sarana & prasarana.</p>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
        {/* Notifikasi */}
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">Notifikasi WhatsApp</h2>
              <p className="text-sm text-neutral-500">Pengaturan pengiriman pesan otomatis.</p>
            </div>
          </div>
          
          <div className="space-y-4 ml-13">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded border-neutral-300 focus:ring-indigo-500" />
              <span className="text-sm text-neutral-700">Kirim notifikasi ke Teknisi Asrama saat ada laporan Ringan</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded border-neutral-300 focus:ring-indigo-500" />
              <span className="text-sm text-neutral-700">Kirim notifikasi ke Teknisi Kantor saat ada laporan Berat</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded border-neutral-300 focus:ring-indigo-500" />
              <span className="text-sm text-neutral-700">Kirim update status ke Mahasiswa pelapor</span>
            </label>
          </div>
        </div>

        {/* Keamanan */}
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">Keamanan & Akses</h2>
              <p className="text-sm text-neutral-500">Pengaturan login dan hak akses pengguna.</p>
            </div>
          </div>
          
          <div className="space-y-4 ml-13">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded border-neutral-300 focus:ring-indigo-500" />
              <span className="text-sm text-neutral-700">Batasi login hanya menggunakan email kampus (@kampus.ac.id)</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 text-indigo-600 rounded border-neutral-300 focus:ring-indigo-500" />
              <span className="text-sm text-neutral-700">Wajibkan verifikasi 2 langkah (2FA) untuk Admin</span>
            </label>
          </div>
        </div>

        {/* Database */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">Backup Data</h2>
              <p className="text-sm text-neutral-500">Pengaturan pencadangan data laporan.</p>
            </div>
          </div>
          
          <div className="space-y-4 ml-13">
            <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl border border-neutral-200">
              <div>
                <p className="text-sm font-medium text-neutral-900">Backup Data ke Spreadsheet (CSV)</p>
                <p className="text-xs text-neutral-500 mt-1">Unduh seluruh data laporan dalam format CSV yang dapat dibuka di Excel atau Google Sheets.</p>
              </div>
              <button 
                onClick={handleBackup}
                disabled={isBackingUp || backupSuccess}
                className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isBackingUp ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    Memproses...
                  </span>
                ) : backupSuccess ? (
                  <span className="flex items-center gap-2 text-emerald-600">
                    <CheckCircle className="w-4 h-4" />
                    Berhasil
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Unduh CSV
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-200 flex justify-end">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Menyimpan...
              </>
            ) : saveSuccess ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Tersimpan
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Simpan Perubahan
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
