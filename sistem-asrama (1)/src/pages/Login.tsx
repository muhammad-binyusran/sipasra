import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../store';
import { MOCK_USERS } from '../mockData';
import { Building2, ShieldCheck, Wrench, HardHat, User, Briefcase, BookOpen, Shield, Sparkles, HeartHandshake, Lock, ArrowLeft } from 'lucide-react';
import { cn } from '../utils';

const roleIcons = {
  PENGELOLA: Briefcase,
  DOSEN: BookOpen,
  MAHASISWA: User,
  PJ_ASRAMA: Building2,
  TEKNISI_ASRAMA: Wrench,
  TEKNISI_KANTOR: HardHat,
  KEAMANAN: Shield,
  KEBERSIHAN: Sparkles,
  LAYANAN: HeartHandshake,
  ADMIN: ShieldCheck,
};

export default function Login() {
  const { login } = useAppContext();
  const navigate = useNavigate();

  const [showAdminPrompt, setShowAdminPrompt] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [adminError, setAdminError] = useState(false);
  const [selectedAdminId, setSelectedAdminId] = useState('');

  const handleLogin = (userId: string, role: string) => {
    if (role === 'ADMIN') {
      setSelectedAdminId(userId);
      setShowAdminPrompt(true);
      setAdminError(false);
      setAdminCode('');
    } else {
      login(userId);
      navigate('/');
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminCode === 'admin123') { // Kode admin yang ditentukan
      login(selectedAdminId);
      navigate('/');
    } else {
      setAdminError(true);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-8 text-center bg-indigo-600 text-white">
          <img src="https://ruangan.netlify.app/logo.png" alt="Logo" className="w-20 h-20 mx-auto mb-4 object-contain drop-shadow-md" referrerPolicy="no-referrer" />
          <h1 className="text-2xl font-bold tracking-tight">Sistem Bagian Umum IAI STIBA Makassar</h1>
          <p className="text-indigo-100 mt-2 text-sm">Manajemen Sarana & Prasarana Kampus</p>
        </div>
        
        <div className="p-8">
          {!showAdminPrompt ? (
            <>
              <h2 className="text-lg font-semibold text-neutral-900 mb-6 text-center">Pilih Peran untuk Masuk (Demo)</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MOCK_USERS.map((user) => {
                  const Icon = roleIcons[user.role as keyof typeof roleIcons] || User;
                  return (
                    <button
                      key={user.id}
                      onClick={() => handleLogin(user.id, user.role)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border border-neutral-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all group text-left"
                    >
                      <div className="w-10 h-10 shrink-0 rounded-full bg-neutral-100 group-hover:bg-indigo-100 flex items-center justify-center text-neutral-500 group-hover:text-indigo-600 transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-neutral-900 truncate">{user.name}</p>
                        <p className="text-[10px] text-neutral-500 truncate">{user.role.replace('_', ' ')}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div>
              <button 
                onClick={() => setShowAdminPrompt(false)}
                className="flex items-center gap-2 text-sm text-neutral-500 hover:text-indigo-600 mb-6 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali
              </button>
              
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-semibold text-neutral-900">Akses Bagian Umum</h2>
                <p className="text-sm text-neutral-500 mt-1">Masukkan kode keamanan untuk melanjutkan.</p>
              </div>

              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div>
                  <input
                    type="password"
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                    placeholder="Kode Admin"
                    className={cn(
                      "w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none transition-all text-center tracking-widest text-lg",
                      adminError 
                        ? "border-red-300 focus:ring-red-500 focus:border-red-500 bg-red-50" 
                        : "border-neutral-300 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                    )}
                    autoFocus
                  />
                  {adminError && (
                    <p className="text-red-500 text-xs mt-2 text-center">Kode yang Anda masukkan salah.</p>
                  )}
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  Masuk sebagai Bagian Umum
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
