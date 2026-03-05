import { Report, Technician, User } from './types';

export const MOCK_USERS: User[] = [
  { id: 'u0a', name: 'Pengelola', role: 'PENGELOLA', noWa: '081100001111' },
  { id: 'u0b', name: 'Dosen', role: 'DOSEN', noWa: '081122223333' },
  { id: 'u1', name: 'Mahasiswa', role: 'MAHASISWA', nim: '12345678', asrama: 'Asrama Putra', kamar: '101', noWa: '081234567890' },
  { id: 'u2', name: 'PJ Asrama', role: 'PJ_ASRAMA' },
  { id: 'u3', name: 'Teknisi Asrama', role: 'TEKNISI_ASRAMA' },
  { id: 'u4', name: 'Teknisi Kantor', role: 'TEKNISI_KANTOR' },
  { id: 'u8', name: 'Keamanan', role: 'KEAMANAN', noWa: '081199998888' },
  { id: 'u9', name: 'Kebersihan', role: 'KEBERSIHAN', noWa: '081177776666' },
  { id: 'u10', name: 'Layanan', role: 'LAYANAN', noWa: '081155554444' },
  { id: 'u11', name: 'PJ Teknisi', role: 'PJ_TEKNISI', noWa: '081133332222' },
  { id: 'u5', name: 'Bagian Umum', role: 'ADMIN' },
];

export const MOCK_REPORTS: Report[] = [
  {
    id: 'REP-001',
    pelaporId: 'u1',
    namaPelapor: 'Mahasiswa',
    noWaPelapor: '081234567890',
    nim: '12345678',
    asrama: 'Asrama Putra',
    kamar: '101',
    kategori: 'RINGAN',
    jenisKerusakan: 'Lampu Putus',
    deskripsi: 'Lampu kamar mandi putus sejak kemarin malam.',
    tanggalLapor: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'SELESAI',
    teknisiId: 'u3',
    namaTeknisi: 'Teknisi Asrama',
    tanggalSelesai: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    logs: [
      { status: 'MENUNGGU', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), by: 'Mahasiswa' },
      { status: 'DIPROSES', timestamp: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString(), by: 'Teknisi Asrama' },
      { status: 'SELESAI', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), by: 'Teknisi Asrama' }
    ]
  },
  {
    id: 'REP-002',
    pelaporId: 'u1',
    namaPelapor: 'Mahasiswa',
    noWaPelapor: '081234567890',
    nim: '12345678',
    asrama: 'Asrama Putra',
    kamar: '101',
    kategori: 'BERAT',
    jenisKerusakan: 'Mesin Air Rusak',
    deskripsi: 'Air tidak mengalir sama sekali di lantai 2.',
    tanggalLapor: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'DIPROSES',
    teknisiId: 'u4',
    namaTeknisi: 'Teknisi Kantor',
    logs: [
      { status: 'MENUNGGU', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), by: 'Mahasiswa' },
      { status: 'DIPROSES', timestamp: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000).toISOString(), by: 'Teknisi Kantor' }
    ]
  },
  {
    id: 'REP-003',
    pelaporId: 'u6',
    namaPelapor: 'Mahasiswa Lain',
    noWaPelapor: '089988887777',
    nim: '87654321',
    asrama: 'Asrama Putri',
    kamar: '205',
    kategori: 'RINGAN',
    jenisKerusakan: 'Keran Bocor',
    deskripsi: 'Keran wastafel terus menetes.',
    tanggalLapor: new Date().toISOString(),
    status: 'MENUNGGU',
    logs: [
      { status: 'MENUNGGU', timestamp: new Date().toISOString(), by: 'Mahasiswa Lain' }
    ]
  },
];

export const MOCK_TECHNICIANS: Technician[] = [
  { id: 'u3', name: 'Teknisi Asrama', role: 'TEKNISI_ASRAMA', specialty: 'Listrik & Air Ringan', activeTasks: 1 },
  { id: 'u4', name: 'Teknisi Kantor', role: 'TEKNISI_KANTOR', specialty: 'Mesin & Instalasi Berat', activeTasks: 2 },
  { id: 'u7', name: 'Teknisi Asrama Lain', role: 'TEKNISI_ASRAMA', specialty: 'Pintu & Jendela', activeTasks: 0 },
  { id: 'u8', name: 'Petugas Keamanan', role: 'KEAMANAN', specialty: 'Keamanan Lingkungan', activeTasks: 0 },
  { id: 'u9', name: 'Petugas Kebersihan', role: 'KEBERSIHAN', specialty: 'Kebersihan Area', activeTasks: 1 },
  { id: 'u10', name: 'Petugas Layanan', role: 'LAYANAN', specialty: 'Layanan Umum', activeTasks: 0 },
];
