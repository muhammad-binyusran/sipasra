import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../store';
import { Category } from '../types';
import { Upload, AlertCircle, CheckCircle, X } from 'lucide-react';
import { cn } from '../utils';

export default function InputLaporan() {
  const { currentUser, addReport } = useAppContext();
  const navigate = useNavigate();

  const isPengelolaOrDosen = ['PENGELOLA', 'DOSEN'].includes(currentUser?.role || '');

  const [formData, setFormData] = useState({
    asrama: currentUser?.asrama || '',
    kamar: currentUser?.kamar || '',
    noWa: currentUser?.noWa || '',
    kategori: 'RINGAN' as Category,
    jenisKerusakan: '',
    deskripsi: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFotoPreview(URL.createObjectURL(file));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (formErrors.includes(name)) {
      setFormErrors(prev => prev.filter(err => err !== name));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    // Validation
    const errors: string[] = [];
    if (!formData.noWa.trim()) errors.push('noWa');
    if (!formData.asrama.trim()) errors.push('asrama');
    if (!formData.kamar.trim()) errors.push('kamar');
    if (!formData.kategori.trim()) errors.push('kategori');
    if (!formData.jenisKerusakan.trim()) errors.push('jenisKerusakan');
    if (!formData.deskripsi.trim()) errors.push('deskripsi');

    if (errors.length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    
    // Simulate network request
    setTimeout(() => {
      addReport({
        pelaporId: currentUser.id,
        namaPelapor: currentUser.name,
        noWaPelapor: formData.noWa,
        nim: currentUser.nim || '-',
        asrama: formData.asrama,
        kamar: formData.kamar,
        kategori: formData.kategori,
        jenisKerusakan: formData.jenisKerusakan,
        deskripsi: formData.deskripsi,
        fotoUrl: fotoPreview || undefined,
      });
      setIsSubmitting(false);
      setShowSuccess(true);
      
      // Determine WhatsApp Number based on rules
      let waNumber = "6285255237905"; // Default fallback
      
      if (formData.kategori === 'KEAMANAN') {
        waNumber = "6289658129471";
      } else if (formData.kategori === 'KEBERSIHAN') {
        waNumber = "6281341393738";
      } else if (formData.kategori === 'LAYANAN') {
        waNumber = "6281341393738";
      } else {
        // Kategori RINGAN or BERAT (Teknisi)
        if (isPengelolaOrDosen) {
          // PJ Pengelola, Dosen, Teknisi Kantor
          waNumber = "6285255237905";
        } else {
          // Mahasiswa (PJ Asrama, Teknisi Asrama)
          const asramaLower = formData.asrama.toLowerCase();
          if (asramaLower.includes('ibnu umar')) {
            waNumber = "6282343075200";
          } else if (asramaLower.includes('said bin tsabit')) {
            waNumber = "6285210848458";
          } else if (asramaLower.includes('abu hurairah')) {
            waNumber = "6281543220104";
          } else {
            // Default for other dorms if not specified
            waNumber = "6285255237905";
          }
        }
      }

      const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      const lokasi = `${formData.asrama} - ${isPengelolaOrDosen ? 'Lantai/Ruang' : ''} ${formData.kamar}`.trim();
      
      let tujuan = "Teknisi Sarana & Prasarana";
      if (formData.kategori === 'KEAMANAN') tujuan = "Keamanan";
      if (formData.kategori === 'KEBERSIHAN') tujuan = "Kebersihan";
      if (formData.kategori === 'LAYANAN') tujuan = "Layanan";

      const waMessage = "Assalamu’alaikum warahmatullahi wabarakatuh.\n\n" +
        "Yth. " + tujuan + "\n" +
        "IAI STIBA Makassar\n\n" +
        "Telah masuk laporan dengan detail:\n\n" +
        "Jenis: " + formData.jenisKerusakan + "\n" +
        "Kategori: " + formData.kategori + "\n" +
        "Lokasi: " + lokasi + "\n" +
        "Pelapor: " + currentUser.name + "\n" +
        "Tanggal Laporan: " + tanggal + "\n\n" +
        "Status: MENUNGGU PENANGANAN\n\n" +
        "Mohon segera ditindaklanjuti.\n\n" +
        "Wassalamu’alaikum warahmatullahi wabarakatuh.";
      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`, '_blank');

      // Reset form
      setFormData({
        asrama: currentUser?.asrama || '',
        kamar: currentUser?.kamar || '',
        noWa: currentUser?.noWa || '',
        kategori: 'RINGAN',
        jenisKerusakan: '',
        deskripsi: '',
      });
      setFotoPreview(null);

      setTimeout(() => {
        setShowSuccess(false);
        navigate('/laporan');
      }, 3000);
    }, 800);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 relative">
      {/* Toast Notification */}
      {showSuccess && (
        <div className="fixed top-24 right-4 md:right-8 z-50 animate-in slide-in-from-top-5 fade-in duration-300">
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl shadow-lg flex items-start gap-3 max-w-md">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-emerald-900">Laporan Berhasil Dikirim!</h3>
              <p className="text-sm mt-1">Notifikasi telah otomatis diteruskan ke teknisi terkait via WhatsApp.</p>
            </div>
            <button onClick={() => setShowSuccess(false)} className="text-emerald-600 hover:text-emerald-800 transition-colors ml-2">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Input Laporan Kerusakan</h1>
        <p className="text-neutral-500 mt-1">Silakan isi form di bawah ini dengan detail kerusakan yang Anda temukan.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
        <div className="p-6 space-y-6">
          
          {/* Info Pelapor (Read Only & Editable WA) */}
          <div className={cn("grid gap-4 p-4 bg-neutral-50 rounded-xl border border-neutral-100", isPengelolaOrDosen ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3")}>
            <div>
              <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Nama Pelapor</label>
              <p className="text-sm font-medium text-neutral-900">{currentUser?.name}</p>
            </div>
            {!isPengelolaOrDosen && (
              <div>
                <label className="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">NIM / ID</label>
                <p className="text-sm font-medium text-neutral-900">{currentUser?.nim || '-'}</p>
              </div>
            )}
            <div>
              <label htmlFor="noWa" className="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">No WhatsApp <span className="text-red-500">*</span></label>
              <input
                type="tel"
                id="noWa"
                name="noWa"
                required
                value={formData.noWa}
                onChange={handleChange}
                className={cn(
                  "w-full px-3 py-1.5 text-sm rounded-lg border focus:ring-2 outline-none transition-all bg-white",
                  formErrors.includes('noWa') ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-neutral-300 focus:ring-indigo-500 focus:border-indigo-500"
                )}
                placeholder="Contoh: 0812..."
              />
              {formErrors.includes('noWa') && <p className="text-xs text-red-500 mt-1">Nomor WhatsApp wajib diisi</p>}
            </div>
          </div>

          {/* Lokasi */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="asrama" className="block text-sm font-medium text-neutral-700 mb-1">{isPengelolaOrDosen ? 'Gedung' : 'Asrama / Gedung'} <span className="text-red-500">*</span></label>
              {isPengelolaOrDosen ? (
                <select
                  id="asrama"
                  name="asrama"
                  required
                  value={formData.asrama}
                  onChange={handleChange}
                  className={cn(
                    "w-full px-4 py-2 rounded-xl border focus:ring-2 outline-none transition-all bg-white",
                    formErrors.includes('asrama') ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-neutral-300 focus:ring-indigo-500 focus:border-indigo-500"
                  )}
                >
                  <option value="" disabled>Pilih Gedung</option>
                  <option value="Muadz bin Jabal">Muadz bin Jabal</option>
                  <option value="Abdullah bin Abbas">Abdullah bin Abbas</option>
                  <option value="Jabir bin Abdullah">Jabir bin Abdullah</option>
                  <option value="Abdullah bin Masud">Abdullah bin Masud</option>
                  <option value="Ummu Salamah">Ummu Salamah</option>
                </select>
              ) : (
                <select
                  id="asrama"
                  name="asrama"
                  required
                  value={formData.asrama}
                  onChange={handleChange}
                  className={cn(
                    "w-full px-4 py-2 rounded-xl border focus:ring-2 outline-none transition-all bg-white",
                    formErrors.includes('asrama') ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-neutral-300 focus:ring-indigo-500 focus:border-indigo-500"
                  )}
                >
                  <option value="" disabled>Pilih Asrama / Gedung</option>
                  <option value="Abu Hurairah">Abu Hurairah</option>
                  <option value="Said bin Tsabit">Said bin Tsabit</option>
                  <option value="Ibnu Umar">Ibnu Umar</option>
                  <option value="Khadijah">Khadijah</option>
                  <option value="Aisyah Lantai 1">Aisyah Lantai 1</option>
                  <option value="Aisyah Lantai 2">Aisyah Lantai 2</option>
                  <option value="Aisyah Lantai 3">Aisyah Lantai 3</option>
                  <option value="Aisyah Lantai 4">Aisyah Lantai 4</option>
                  <option value="Aisyah Lantai 5">Aisyah Lantai 5</option>
                </select>
              )}
              {formErrors.includes('asrama') && <p className="text-xs text-red-500 mt-1">Lokasi wajib dipilih</p>}
            </div>
            <div>
              <label htmlFor="kamar" className="block text-sm font-medium text-neutral-700 mb-1">Lantai / Ruang <span className="text-red-500">*</span></label>
              <input
                type="text"
                id="kamar"
                name="kamar"
                required
                value={formData.kamar}
                onChange={handleChange}
                className={cn(
                  "w-full px-4 py-2 rounded-xl border focus:ring-2 outline-none transition-all",
                  formErrors.includes('kamar') ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-neutral-300 focus:ring-indigo-500 focus:border-indigo-500"
                )}
                placeholder={isPengelolaOrDosen ? "Contoh: Ruang Dosen Lantai 2" : "Contoh: Kamar 12 Lantai 1, WC Lantai 2"}
              />
              {formErrors.includes('kamar') && <p className="text-xs text-red-500 mt-1">Lantai / Ruang wajib diisi</p>}
            </div>
          </div>

          {/* Kategori & Jenis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="kategori" className="block text-sm font-medium text-neutral-700 mb-1">Kategori <span className="text-red-500">*</span></label>
              <select
                id="kategori"
                name="kategori"
                required
                value={formData.kategori}
                onChange={handleChange}
                className={cn(
                  "w-full px-4 py-2 rounded-xl border focus:ring-2 outline-none transition-all bg-white",
                  formErrors.includes('kategori') ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-neutral-300 focus:ring-indigo-500 focus:border-indigo-500"
                )}
              >
                <option value="RINGAN">Ringan (Lampu, Keran, Pintu)</option>
                <option value="BERAT">Berat (Mesin Air, Listrik Besar)</option>
                <option value="KEAMANAN">Keamanan (Gangguan, Kehilangan, dll)</option>
                <option value="KEBERSIHAN">Kebersihan (Sampah, Kotor, dll)</option>
                <option value="LAYANAN">Layanan (Konsumsi, Laundry, dll)</option>
              </select>
              {formErrors.includes('kategori') && <p className="text-xs text-red-500 mt-1">Kategori wajib dipilih</p>}
            </div>
            <div>
              <label htmlFor="jenisKerusakan" className="block text-sm font-medium text-neutral-700 mb-1">Jenis <span className="text-red-500">*</span></label>
              <input
                type="text"
                id="jenisKerusakan"
                name="jenisKerusakan"
                required
                value={formData.jenisKerusakan}
                onChange={handleChange}
                className={cn(
                  "w-full px-4 py-2 rounded-xl border focus:ring-2 outline-none transition-all",
                  formErrors.includes('jenisKerusakan') ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-neutral-300 focus:ring-indigo-500 focus:border-indigo-500"
                )}
                placeholder="Contoh: Lampu Putus"
              />
              {formErrors.includes('jenisKerusakan') && <p className="text-xs text-red-500 mt-1">Jenis kerusakan wajib diisi</p>}
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label htmlFor="deskripsi" className="block text-sm font-medium text-neutral-700 mb-1">Deskripsi Detail <span className="text-red-500">*</span></label>
            <textarea
              id="deskripsi"
              name="deskripsi"
              required
              rows={4}
              value={formData.deskripsi}
              onChange={handleChange}
              className={cn(
                "w-full px-4 py-2 rounded-xl border focus:ring-2 outline-none transition-all resize-none",
                formErrors.includes('deskripsi') ? "border-red-500 focus:ring-red-500 focus:border-red-500" : "border-neutral-300 focus:ring-indigo-500 focus:border-indigo-500"
              )}
              placeholder="Jelaskan detail kerusakan yang terjadi..."
            />
            {formErrors.includes('deskripsi') && <p className="text-xs text-red-500 mt-1">Deskripsi wajib diisi</p>}
          </div>

          {/* Foto Upload */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Upload Foto Bukti</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-neutral-300 border-dashed rounded-xl hover:border-indigo-500 transition-colors cursor-pointer bg-neutral-50 relative overflow-hidden">
              {fotoPreview ? (
                <div className="relative w-full h-48">
                  <img src={fotoPreview} alt="Preview" className="w-full h-full object-contain" />
                  <button 
                    type="button" 
                    onClick={() => setFotoPreview(null)}
                    className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md text-red-500 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-1 text-center">
                  <Upload className="mx-auto h-12 w-12 text-neutral-400" />
                  <div className="flex text-sm text-neutral-600 justify-center">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-transparent rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                      <span>Upload a file</span>
                      <input id="file-upload" name="file-upload" type="file" accept="image/*" className="sr-only" onChange={handleFileChange} />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-neutral-500">PNG, JPG, GIF up to 10MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Notif Info */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 text-blue-800 rounded-xl">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-sm">
              Laporan Anda akan otomatis diteruskan ke Teknisi, Keamanan, Kebersihan, atau Layanan melalui notifikasi WhatsApp.
            </p>
          </div>

        </div>
        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          {formErrors.length > 0 ? (
            <div className="flex items-center gap-2 text-red-600 text-sm font-medium">
              <AlertCircle className="w-4 h-4" />
              Mohon lengkapi semua field yang wajib diisi (*)
            </div>
          ) : (
            <div />
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? 'Mengirim...' : 'Kirim Laporan'}
          </button>
        </div>
      </form>
    </div>
  );
}
