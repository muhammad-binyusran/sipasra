export type Role = 'PENGELOLA' | 'DOSEN' | 'MAHASISWA' | 'PJ_ASRAMA' | 'TEKNISI_ASRAMA' | 'TEKNISI_KANTOR' | 'KEAMANAN' | 'KEBERSIHAN' | 'LAYANAN' | 'ADMIN' | 'PJ_TEKNISI';

export type Category = 'RINGAN' | 'BERAT' | 'KEAMANAN' | 'KEBERSIHAN' | 'LAYANAN';

export type Status = 'MENUNGGU' | 'DIPROSES' | 'SELESAI' | 'PENDING' | 'BUTUH_SPAREPART';

export interface User {
  id: string;
  name: string;
  role: Role;
  nim?: string;
  asrama?: string;
  kamar?: string;
  noWa?: string;
}

export interface Report {
  id: string;
  pelaporId: string;
  namaPelapor: string;
  noWaPelapor: string;
  nim: string;
  asrama: string;
  kamar: string;
  kategori: Category;
  jenisKerusakan: string;
  deskripsi: string;
  fotoUrl?: string;
  tanggalLapor: string;
  status: Status;
  teknisiId?: string;
  namaTeknisi?: string;
  fotoPerbaikanUrl?: string;
  tanggalSelesai?: string;
  logs?: { status: Status; timestamp: string; by: string }[];
}

export interface Technician {
  id: string;
  name: string;
  role: Role;
  specialty: string;
  activeTasks: number;
}
