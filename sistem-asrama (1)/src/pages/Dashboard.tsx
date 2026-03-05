import React from 'react';
import { useAppContext } from '../store';
import { FileText, CheckCircle, Clock, AlertCircle, Wrench, PhoneCall } from 'lucide-react';
import { cn } from '../utils';
import { format } from 'date-fns';

export default function Dashboard() {
  const { reports, currentUser } = useAppContext();

  const isPelapor = ['MAHASISWA', 'DOSEN', 'PENGELOLA'].includes(currentUser?.role || '');
  const isTeknisi = currentUser?.role.startsWith('TEKNISI');
  const isKeamanan = currentUser?.role === 'KEAMANAN';
  const isKebersihan = currentUser?.role === 'KEBERSIHAN';
  const isLayanan = currentUser?.role === 'LAYANAN';

  const filteredReports = React.useMemo(() => {
    if (isPelapor) return reports.filter(r => r.pelaporId === currentUser.id);
    if (isTeknisi) return reports.filter(r => 
      (currentUser.role === 'TEKNISI_ASRAMA' && r.kategori === 'RINGAN') ||
      (currentUser.role === 'TEKNISI_KANTOR' && r.kategori === 'BERAT')
    );
    if (isKeamanan) return reports.filter(r => r.kategori === 'KEAMANAN');
    if (isKebersihan) return reports.filter(r => r.kategori === 'KEBERSIHAN');
    if (isLayanan) return reports.filter(r => r.kategori === 'LAYANAN');
    return reports;
  }, [reports, currentUser, isPelapor, isTeknisi, isKeamanan, isKebersihan, isLayanan]);

  const stats = [
    { label: 'Total Laporan', value: filteredReports.length, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Selesai', value: filteredReports.filter(r => r.status === 'SELESAI').length, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Diproses', value: filteredReports.filter(r => r.status === 'DIPROSES').length, icon: Wrench, color: 'text-amber-600', bg: 'bg-amber-100' },
    { label: 'Menunggu', value: filteredReports.filter(r => r.status === 'MENUNGGU').length, icon: Clock, color: 'text-neutral-600', bg: 'bg-neutral-100' },
    { label: 'Pending/Sparepart', value: filteredReports.filter(r => ['PENDING', 'BUTUH_SPAREPART'].includes(r.status)).length, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100' },
  ];

  const recentReports = filteredReports.slice(0, 5);

  return (
    <div className="space-y-6">
      {isPelapor && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-red-900 font-semibold text-lg">Keadaan Darurat?</h3>
              <p className="text-red-700 text-sm mt-1">Jika terjadi keadaan darurat yang membutuhkan penanganan segera (kebakaran, korsleting besar, dll), silakan hubungi kontak darurat.</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <a 
              href="https://wa.me/6281242825607?text=DARURAT!%20Mohon%20bantuan%20segera%20di%20area%20kampus/asrama." 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              Darurat 1
            </a>
            <a 
              href="https://wa.me/6282194809564?text=DARURAT!%20Mohon%20bantuan%20segera%20di%20area%20kampus/asrama." 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              Darurat 2
            </a>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Dashboard</h1>
        <p className="text-neutral-500 mt-1">Selamat datang, {currentUser?.name}. Berikut ringkasan laporan sarana & prasarana.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex flex-col items-center text-center">
            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-4", stat.bg, stat.color)}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-3xl font-light text-neutral-900 mb-1">{stat.value}</p>
            <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">Laporan Terbaru</h2>
        </div>
        <div className="divide-y divide-neutral-200">
          {recentReports.length > 0 ? (
            recentReports.map((report) => (
              <div key={report.id} className="p-6 hover:bg-neutral-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-neutral-900">{report.id}</span>
                    <span className="text-xs text-neutral-500">•</span>
                    <span className="text-xs text-neutral-500">{format(new Date(report.tanggalLapor), 'dd MMM yyyy, HH:mm')}</span>
                  </div>
                  <p className="text-base font-medium text-neutral-900">{report.jenisKerusakan}</p>
                  <p className="text-sm text-neutral-500 mt-1">{report.asrama} - Kamar {report.kamar}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "px-2.5 py-1 text-xs font-medium rounded-full",
                    report.kategori === 'RINGAN' ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"
                  )}>
                    {report.kategori}
                  </span>
                  <span className={cn(
                    "px-2.5 py-1 text-xs font-medium rounded-full border",
                    report.status === 'SELESAI' ? "bg-emerald-50 border-emerald-200 text-emerald-700" :
                    report.status === 'DIPROSES' ? "bg-amber-50 border-amber-200 text-amber-700" :
                    report.status === 'MENUNGGU' ? "bg-neutral-50 border-neutral-200 text-neutral-700" :
                    "bg-red-50 border-red-200 text-red-700"
                  )}>
                    {report.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-neutral-500">
              Belum ada laporan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
