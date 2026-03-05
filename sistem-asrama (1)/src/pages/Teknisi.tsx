import React from 'react';
import { MOCK_TECHNICIANS } from '../mockData';
import { HardHat, Wrench, Briefcase, Activity, Shield, Trash2, HeartHandshake } from 'lucide-react';
import { cn } from '../utils';

export default function Teknisi() {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'TEKNISI_ASRAMA': return <Wrench className="w-6 h-6" />;
      case 'TEKNISI_KANTOR': return <HardHat className="w-6 h-6" />;
      case 'KEAMANAN': return <Shield className="w-6 h-6" />;
      case 'KEBERSIHAN': return <Trash2 className="w-6 h-6" />;
      case 'LAYANAN': return <HeartHandshake className="w-6 h-6" />;
      default: return <Briefcase className="w-6 h-6" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'TEKNISI_ASRAMA': return "bg-blue-500";
      case 'TEKNISI_KANTOR': return "bg-orange-500";
      case 'KEAMANAN': return "bg-purple-500";
      case 'KEBERSIHAN': return "bg-emerald-500";
      case 'LAYANAN': return "bg-pink-500";
      default: return "bg-neutral-500";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Data Petugas & Teknisi</h1>
        <p className="text-neutral-500 mt-1">Daftar teknisi, petugas keamanan, kebersihan, dan layanan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_TECHNICIANS.map((tech) => (
          <div key={tech.id} className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-6 border-b border-neutral-100 flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center text-white font-bold",
                getRoleColor(tech.role)
              )}>
                {getRoleIcon(tech.role)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-neutral-900">{tech.name}</h3>
                <p className="text-sm text-neutral-500">{tech.role.replace('_', ' ')}</p>
              </div>
            </div>
            <div className="p-6 bg-neutral-50 space-y-4">
              <div className="flex items-center gap-3 text-sm text-neutral-700">
                <Briefcase className="w-4 h-4 text-neutral-400" />
                <span>Spesialisasi: <span className="font-medium">{tech.specialty}</span></span>
              </div>
              <div className="flex items-center gap-3 text-sm text-neutral-700">
                <Activity className="w-4 h-4 text-neutral-400" />
                <span>Tugas Aktif: <span className={cn("font-bold", tech.activeTasks > 0 ? "text-amber-600" : "text-emerald-600")}>{tech.activeTasks}</span></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
