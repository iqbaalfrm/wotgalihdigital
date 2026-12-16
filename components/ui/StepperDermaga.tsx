import React from 'react';
import { Anchor, Search, FileCheck, CheckCircle2, XCircle } from 'lucide-react';
import { getStatusLabel } from '@/lib/status';

interface StepperDermagaProps {
  currentStatus: 'diajukan' | 'diproses' | 'disetujui' | 'ditolak' | 'selesai' | string;
  riwayat?: Array<{
    status: string;
    catatan?: string | null;
    diprosesOleh?: string | null;
    createdAt: string | Date;
  }>;
}

export const StepperDermaga: React.FC<StepperDermagaProps> = ({ currentStatus, riwayat = [] }) => {
  const isDitolak = currentStatus === 'ditolak';

  const steps = [
    {
      id: 'diajukan',
      title: 'Permohonan Masuk',
      subtitle: 'Surat berhasil dikirim warga',
      icon: Anchor,
    },
    {
      id: 'diproses',
      title: 'Verifikasi Berkas',
      subtitle: 'Ditinjau Perangkat Desa Wotgalih',
      icon: Search,
    },
    {
      id: 'disetujui',
      title: 'Disetujui',
      subtitle: 'Surat telah ditandatangani',
      icon: FileCheck,
    },
    {
      id: isDitolak ? 'ditolak' : 'selesai',
      title: isDitolak ? 'Pengajuan Ditolak' : 'Surat Selesai',
      subtitle: isDitolak ? 'Perlu perbaikan data/persyaratan' : 'Siap diambil / diserahkan',
      icon: isDitolak ? XCircle : CheckCircle2,
    },
  ];

  // Map step index based on status
  const getStepStatusIndex = (status: string) => {
    switch (status) {
      case 'diajukan':
        return 0;
      case 'diproses':
        return 1;
      case 'disetujui':
        return 2;
      case 'ditolak':
      case 'selesai':
        return 3;
      default:
        return 0;
    }
  };

  const activeIndex = getStepStatusIndex(currentStatus);

  return (
    <div className="w-full py-6 px-4 bg-white/90 rounded-xl border border-ocean-mid/20">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-ocean-mid/10">
        <div>
          <h3 className="font-serif text-lg font-bold text-ocean-dark flex items-center gap-2">
            <Anchor className="h-5 w-5 text-ochre" strokeWidth={1.5} aria-hidden="true" />
            Pelacak Status Dermaga Wotgalih
          </h3>
          <p className="text-xs text-ocean-mid">
            Pemantauan alur pengajuan surat administrasi secara langsung
          </p>
        </div>
      </div>

      {/* Dermaga Buoy Stepper Container */}
      <div className="relative my-6 px-2">
        {/* Connecting Rope / Line */}
        <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-1.5 bg-sand-dark/60 rounded-full z-0">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              isDitolak ? 'bg-coral' : 'bg-ocean-mid'
            }`}
            style={{
              width: `${(activeIndex / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {/* Buoy Nodes */}
        <div className="relative z-10 flex justify-between items-center">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = idx < activeIndex;
            const isCurrent = idx === activeIndex;

            let buoyBg = 'bg-sand border-ocean-mid/30 text-ocean-mid';
            let buoyRing = '';

            if (isCompleted) {
              buoyBg = 'bg-sea-green border-sea-green text-white shadow-md shadow-sea-green/30';
            } else if (isCurrent) {
              if (isDitolak) {
                buoyBg = 'bg-coral border-coral text-white shadow-lg shadow-coral/30';
                buoyRing = 'ring-4 ring-coral/20 animate-pulse';
              } else {
                buoyBg = 'bg-ochre border-ochre text-white shadow-lg shadow-ochre/30';
                buoyRing = 'ring-4 ring-ochre/20 animate-wave';
              }
            }

            return (
              <div key={step.id} className="flex flex-col items-center group text-center max-w-[100px] sm:max-w-[140px]">
                {/* Buoy Circle */}
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${buoyBg} ${buoyRing}`}
                >
                  <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                </div>

                {/* Step Text Label */}
                <div className="mt-3">
                  <p
                    className={`text-xs sm:text-sm font-semibold transition-colors ${
                      isCurrent
                        ? isDitolak
                          ? 'text-coral'
                          : 'text-ochre'
                        : isCompleted
                        ? 'text-sea-green font-bold'
                        : 'text-ocean-mid'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-[10px] sm:text-xs text-ocean-mid hidden sm:block mt-0.5 line-clamp-1">
                    {step.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Timeline Log from RiwayatStatus */}
      {riwayat.length > 0 && (
        <div className="mt-6 pt-4 border-t border-ocean-mid/10">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ocean-dark">
            Riwayat Pemrosesan Dokumen
          </h3>
          <div className="space-y-3">
            {riwayat.map((r, i) => (
              <div
                key={i}
                className="flex items-start gap-3 text-xs bg-sand-light/60 p-3 rounded-xl border border-ocean-mid/10"
              >
                <div className="mt-0.5 font-mono text-ocean-mid text-[11px] whitespace-nowrap">
                  {new Date(r.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ocean-dark">
                      Status: {getStatusLabel(r.status)}
                    </span>
                    {r.diprosesOleh && (
                      <span className="text-[10px] bg-ocean-soft px-2 py-0.5 rounded text-ocean-mid">
                        Oleh: {r.diprosesOleh}
                      </span>
                    )}
                  </div>
                  {r.catatan && <p className="text-ocean-mid mt-1 italic">&quot;{r.catatan}&quot;</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
