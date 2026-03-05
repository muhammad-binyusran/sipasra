import React, { useState } from 'react';
import { useAppContext } from '../store';
import { format, startOfDay, endOfDay } from 'date-fns';
import { Search, Filter, MoreVertical, Eye, CheckCircle, Wrench, AlertCircle, Clock, Trash2, X, MessageCircle, Download, Calendar, ChevronLeft, ChevronRight, UserPlus } from 'lucide-react';
import { cn } from '../utils';
import { Status, Report } from '../types';

export default function DataLaporan() {
  const { reports, users, currentUser, updateReportStatus, deleteReport, assignReport } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Modal states
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);
  const [reportToAssign, setReportToAssign] = useState<Report | null>(null);
  const [selectedTechnician, setSelectedTechnician] = useState<string>('');

  const isPelapor = ['MAHASISWA', 'DOSEN', 'PENGELOLA'].includes(currentUser?.role || '');
  const isTeknisi = currentUser?.role.startsWith('TEKNISI');
  const isKeamanan = currentUser?.role === 'KEAMANAN';
  const isKebersihan = currentUser?.role === 'KEBERSIHAN';
  const isLayanan = currentUser?.role === 'LAYANAN';
  const isPjTeknisi = currentUser?.role === 'PJ_TEKNISI';

  const filteredReports = React.useMemo(() => {
    let result = reports;
    
    // Role based filtering
    if (isPelapor) {
      result = result.filter(r => r.pelaporId === currentUser?.id);
    } else if (isTeknisi) {
      result = result.filter(r => 
        (currentUser?.role === 'TEKNISI_ASRAMA' && r.kategori === 'RINGAN') ||
        (currentUser?.role === 'TEKNISI_KANTOR' && r.kategori === 'BERAT')
      );
    } else if (isKeamanan) {
      result = result.filter(r => r.kategori === 'KEAMANAN');
    } else if (isKebersihan) {
      result = result.filter(r => r.kategori === 'KEBERSIHAN');
    } else if (isLayanan) {
      result = result.filter(r => r.kategori === 'LAYANAN');
    }
    // ADMIN, PJ_ASRAMA, and PJ_TEKNISI see all reports

    // Search filter
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(r => 
        r.id.toLowerCase().includes(lowerSearch) ||
        r.jenisKerusakan.toLowerCase().includes(lowerSearch) ||
        r.asrama.toLowerCase().includes(lowerSearch)
      );
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      result = result.filter(r => r.status === statusFilter);
    }

    // Date filter
    if (startDate) {
      const start = startOfDay(new Date(startDate));
      result = result.filter(r => new Date(r.tanggalLapor) >= start);
    }
    if (endDate) {
      const end = endOfDay(new Date(endDate));
      result = result.filter(r => new Date(r.tanggalLapor) <= end);
    }

    return result;
  }, [reports, currentUser, isPelapor, isTeknisi, isKeamanan, isKebersihan, isLayanan, searchTerm, statusFilter, startDate, endDate]);

  // Pagination logic
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const paginatedReports = filteredReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, startDate, endDate]);

  const handleExportCSV = () => {
    if (filteredReports.length === 0) return;

    const headers = ['ID', 'Tanggal Lapor', 'Pelapor', 'No WA', 'Asrama', 'Kamar', 'Kategori', 'Jenis Kerusakan', 'Status', 'Teknisi', 'Tanggal Selesai'];
    const csvData = filteredReports.map(r => [
      r.id,
      format(new Date(r.tanggalLapor), 'yyyy-MM-dd HH:mm:ss'),
      `"${r.namaPelapor}"`,
      `"${r.noWaPelapor}"`,
      `"${r.asrama}"`,
      `"${r.kamar}"`,
      r.kategori,
      `"${r.jenisKerusakan}"`,
      r.status,
      `"${r.namaTeknisi || '-'}"`,
      r.tanggalSelesai ? format(new Date(r.tanggalSelesai), 'yyyy-MM-dd HH:mm:ss') : '-'
    ]);

    const csvContent = [headers.join(','), ...csvData.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Laporan_Sarpras_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleStatusChange = (id: string, newStatus: Status) => {
    if (!currentUser) return;
    updateReportStatus(id, newStatus, currentUser.id, currentUser.name);

    const report = reports.find(r => r.id === id);
    
    if (newStatus === 'SELESAI' && report && report.noWaPelapor) {
      setSuccessMessage('Status diubah menjadi Selesai. Mengarahkan ke WhatsApp pelapor...');
      setShowSuccess(true);
      
      setTimeout(() => {
        const waMessage = `Assalamu’alaikum warahmatullahi wabarakatuh.\n\nYth. ${report.namaPelapor},\n\nLaporan Anda dengan detail:\nJenis: ${report.jenisKerusakan}\nLokasi: ${report.asrama} - ${report.kamar}\n\nTelah *SELESAI* ditangani oleh petugas/teknisi kami.\n\nTerima kasih atas laporannya.\nWassalamu’alaikum warahmatullahi wabarakatuh.`;
        
        let phone = report.noWaPelapor.replace(/\D/g, '');
        if (phone.startsWith('0')) {
          phone = '62' + phone.substring(1);
        }
        
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(waMessage)}`, '_blank');
        setShowSuccess(false);
      }, 2000);
    } else {
      setSuccessMessage(`Status laporan berhasil diubah menjadi ${newStatus.replace('_', ' ')}`);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleDeleteConfirm = () => {
    if (reportToDelete) {
      deleteReport(reportToDelete);
      setSuccessMessage('Laporan berhasil dihapus.');
      setShowSuccess(true);
      setReportToDelete(null);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleContactReporter = (report: Report) => {
    const waMessage = `Assalamu’alaikum warahmatullahi wabarakatuh.\n\nYth. ${report.namaPelapor},\n\nTerkait laporan Anda:\nJenis: ${report.jenisKerusakan}\nLokasi: ${report.asrama} - ${report.kamar}\n\n`;
    let phone = report.noWaPelapor.replace(/\D/g, '');
    if (phone.startsWith('0')) {
      phone = '62' + phone.substring(1);
    }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(waMessage)}`, '_blank');
  };

  const getStatusBadge = (status: Status) => {
    switch (status) {
      case 'SELESAI': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700"><CheckCircle className="w-3.5 h-3.5" /> Selesai</span>;
      case 'DIPROSES': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-amber-50 border border-amber-200 text-amber-700"><Wrench className="w-3.5 h-3.5" /> Diproses</span>;
      case 'MENUNGGU': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-neutral-100 border border-neutral-200 text-neutral-700"><Clock className="w-3.5 h-3.5" /> Menunggu</span>;
      default: return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-red-50 border border-red-200 text-red-700"><AlertCircle className="w-3.5 h-3.5" /> {status.replace('_', ' ')}</span>;
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {showSuccess && (
        <div className="fixed top-24 right-4 md:right-8 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl shadow-lg flex items-start gap-3 max-w-md">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-emerald-900">Berhasil!</h3>
              <p className="text-sm mt-1">{successMessage}</p>
            </div>
            <button onClick={() => setShowSuccess(false)} className="text-emerald-600 hover:text-emerald-800 transition-colors ml-2">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Data Laporan</h1>
          <p className="text-neutral-500 mt-1">Daftar semua laporan kerusakan sarana & prasarana.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input 
              type="text" 
              placeholder="Cari ID, Asrama..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm rounded-xl border border-neutral-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all w-full sm:w-48"
            />
          </div>
          
          <div className="flex items-center gap-2 bg-white border border-neutral-300 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all">
            <Calendar className="w-4 h-4 text-neutral-400 shrink-0" />
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="text-sm outline-none bg-transparent w-28 text-neutral-700"
              title="Tanggal Mulai"
            />
            <span className="text-neutral-400 text-sm">-</span>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="text-sm outline-none bg-transparent w-28 text-neutral-700"
              title="Tanggal Akhir"
            />
          </div>

          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-9 pr-8 py-2 text-sm rounded-xl border border-neutral-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none bg-white"
            >
              <option value="ALL">Semua Status</option>
              <option value="MENUNGGU">Menunggu</option>
              <option value="DIPROSES">Diproses</option>
              <option value="SELESAI">Selesai</option>
              <option value="PENDING">Pending</option>
              <option value="BUTUH_SPAREPART">Butuh Sparepart</option>
            </select>
          </div>

          {(currentUser?.role === 'ADMIN' || currentUser?.role === 'PENGELOLA') && (
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-sm font-medium transition-colors border border-indigo-200"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase tracking-wider text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">ID & Tanggal</th>
                <th className="px-6 py-4">Pelapor</th>
                <th className="px-6 py-4">Lokasi</th>
                <th className="px-6 py-4">Jenis</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Teknisi</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {paginatedReports.length > 0 ? (
                paginatedReports.map((report) => (
                  <tr key={report.id} className="hover:bg-neutral-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-medium text-neutral-900">{report.id}</div>
                      <div className="text-neutral-500 text-xs mt-0.5">{format(new Date(report.tanggalLapor), 'dd MMM yyyy')}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-neutral-900 font-medium">{report.namaPelapor}</div>
                      <div className="text-neutral-500 text-xs mt-0.5">{report.noWaPelapor}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-neutral-900">{report.asrama}</div>
                      <div className="text-neutral-500 text-xs mt-0.5">{report.kamar}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-neutral-900">{report.jenisKerusakan}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn(
                          "px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider",
                          report.kategori === 'RINGAN' ? "bg-blue-100 text-blue-700" : 
                          report.kategori === 'BERAT' ? "bg-orange-100 text-orange-700" : 
                          report.kategori === 'KEAMANAN' ? "bg-purple-100 text-purple-700" : 
                          report.kategori === 'KEBERSIHAN' ? "bg-emerald-100 text-emerald-700" :
                          "bg-pink-100 text-pink-700"
                        )}>
                          {report.kategori}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(report.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-neutral-900">{report.namaTeknisi || '-'}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {(isTeknisi || isKeamanan || isKebersihan || isLayanan || isPjTeknisi) && (
                          <select
                            onChange={(e) => handleStatusChange(report.id, e.target.value as Status)}
                            value={report.status}
                            className="text-xs rounded-lg border border-neutral-300 py-1.5 px-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                          >
                            <option value="MENUNGGU">Menunggu</option>
                            <option value="DIPROSES">Proses</option>
                            <option value="SELESAI">Selesai</option>
                            <option value="PENDING">Pending</option>
                            <option value="BUTUH_SPAREPART">Butuh Sparepart</option>
                          </select>
                        )}
                        {(isPjTeknisi || currentUser?.role === 'ADMIN') && (
                          <button 
                            onClick={() => setReportToAssign(report)}
                            className="p-1.5 text-neutral-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                            title="Tugaskan Teknisi"
                          >
                            <UserPlus className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => setSelectedReport(report)}
                          className="p-1.5 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" 
                          title="Lihat Detail"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {(isTeknisi || currentUser?.role === 'ADMIN' || isKeamanan || isKebersihan || isLayanan) && (
                          <button 
                            onClick={() => handleContactReporter(report)}
                            className="p-1.5 text-neutral-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" 
                            title="Hubungi Pelapor via WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>
                        )}
                        {(currentUser?.role === 'ADMIN' || currentUser?.id === report.pelaporId) && (
                          <button 
                            onClick={() => setReportToDelete(report.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
                            title="Hapus Laporan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-neutral-500">
                    Tidak ada data laporan yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
          <p className="text-sm text-neutral-500">
            Menampilkan <span className="font-medium text-neutral-900">{(currentPage - 1) * itemsPerPage + 1}</span> hingga <span className="font-medium text-neutral-900">{Math.min(currentPage * itemsPerPage, filteredReports.length)}</span> dari <span className="font-medium text-neutral-900">{filteredReports.length}</span> laporan
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-neutral-300 text-neutral-600 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "w-8 h-8 rounded-lg text-sm font-medium transition-colors",
                    currentPage === page 
                      ? "bg-indigo-600 text-white" 
                      : "text-neutral-600 hover:bg-neutral-100"
                  )}
                >
                  {page}
                </button>
              ))}
            </div>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-neutral-300 text-neutral-600 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
              <h2 className="text-lg font-bold text-neutral-900">Detail Laporan {selectedReport.id}</h2>
              <button 
                onClick={() => setSelectedReport(null)}
                className="p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              <div className="flex items-center justify-between">
                {getStatusBadge(selectedReport.status)}
                <span className="text-sm text-neutral-500">{format(new Date(selectedReport.tanggalLapor), 'dd MMMM yyyy, HH:mm')}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Informasi Pelapor</h3>
                    <p className="text-sm font-medium text-neutral-900">{selectedReport.namaPelapor}</p>
                    <p className="text-sm text-neutral-600">NIM/ID: {selectedReport.nim || '-'}</p>
                    <p className="text-sm text-neutral-600">WA: {selectedReport.noWaPelapor}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Lokasi</h3>
                    <p className="text-sm font-medium text-neutral-900">{selectedReport.asrama}</p>
                    <p className="text-sm text-neutral-600">Kamar/Ruangan: {selectedReport.kamar}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Detail Kerusakan</h3>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn(
                        "px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider",
                        selectedReport.kategori === 'RINGAN' ? "bg-blue-100 text-blue-700" : 
                        selectedReport.kategori === 'BERAT' ? "bg-orange-100 text-orange-700" : 
                        selectedReport.kategori === 'KEAMANAN' ? "bg-purple-100 text-purple-700" : 
                        selectedReport.kategori === 'KEBERSIHAN' ? "bg-emerald-100 text-emerald-700" :
                        "bg-pink-100 text-pink-700"
                      )}>
                        {selectedReport.kategori}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-neutral-900">{selectedReport.jenisKerusakan}</p>
                    <p className="text-sm text-neutral-600 mt-2 bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                      {selectedReport.deskripsi || 'Tidak ada deskripsi tambahan.'}
                    </p>
                  </div>

                  {selectedReport.logs && selectedReport.logs.length > 0 ? (
                    <div>
                      <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-3">Riwayat Penanganan</h3>
                      <div className="space-y-4 relative before:absolute before:inset-0 before:ml-[9px] before:-translate-x-px before:h-full before:w-0.5 before:bg-neutral-200">
                        {selectedReport.logs.map((log, idx) => (
                          <div key={idx} className="relative flex items-start gap-4">
                            <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-white bg-indigo-500 shrink-0 z-10 mt-1"></div>
                            <div className="flex-1 bg-white p-3 rounded-xl border border-neutral-100 shadow-sm">
                              <div className="flex items-center justify-between mb-1">
                                <span className={cn(
                                  "text-[10px] font-bold uppercase tracking-wider",
                                  log.status === 'SELESAI' ? "text-emerald-600" :
                                  log.status === 'DIPROSES' ? "text-amber-600" :
                                  log.status === 'MENUNGGU' ? "text-neutral-600" :
                                  "text-red-600"
                                )}>
                                  {log.status.replace('_', ' ')}
                                </span>
                                <span className="text-[10px] text-neutral-400">{format(new Date(log.timestamp), 'dd MMM, HH:mm')}</span>
                              </div>
                              <p className="text-xs text-neutral-600">Oleh: <span className="font-medium text-neutral-900">{log.by}</span></p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : selectedReport.teknisiId ? (
                    <div>
                      <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Ditangani Oleh</h3>
                      <p className="text-sm font-medium text-neutral-900">{selectedReport.namaTeknisi}</p>
                      {selectedReport.tanggalSelesai && (
                        <p className="text-sm text-neutral-600">Selesai: {format(new Date(selectedReport.tanggalSelesai), 'dd MMM yyyy, HH:mm')}</p>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>

              {selectedReport.fotoUrl && (
                <div>
                  <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Foto Kerusakan</h3>
                  <img 
                    src={selectedReport.fotoUrl} 
                    alt="Foto Kerusakan" 
                    className="w-full max-w-sm rounded-xl border border-neutral-200 shadow-sm"
                  />
                </div>
              )}
            </div>
            
            <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50 flex justify-end">
              <button 
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 rounded-xl text-sm font-medium hover:bg-neutral-50 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {reportToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900 mb-2">Hapus Laporan?</h3>
              <p className="text-sm text-neutral-500">
                Apakah Anda yakin ingin menghapus laporan ini? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="p-4 bg-neutral-50 flex gap-3">
              <button 
                onClick={() => setReportToDelete(null)}
                className="flex-1 px-4 py-2.5 bg-white border border-neutral-300 text-neutral-700 rounded-xl text-sm font-medium hover:bg-neutral-50 transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={handleDeleteConfirm}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors shadow-sm"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
