import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  status: 'diajukan' | 'diproses' | 'disetujui' | 'ditolak' | 'selesai' | string;
  className?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ status, className = '', size = 'md' }) => {
  const normalizedStatus = status.toLowerCase();

  const statusConfig: Record<string, { label: string; bg: string; text: string; border: string; dot: string }> = {
    diajukan: {
      label: 'Diajukan',
      bg: 'bg-sand-dark/40',
      text: 'text-ocean-dark',
      border: 'border-ochre/30',
      dot: 'bg-ochre',
    },
    diproses: {
      label: 'Diproses',
      bg: 'bg-ocean-soft',
      text: 'text-ocean-mid',
      border: 'border-ocean-mid/30',
      dot: 'bg-ocean-mid animate-pulse',
    },
    disetujui: {
      label: 'Disetujui',
      bg: 'bg-sea-light',
      text: 'text-sea-green',
      border: 'border-sea-green/30',
      dot: 'bg-sea-green',
    },
    ditolak: {
      label: 'Ditolak',
      bg: 'bg-coral-soft',
      text: 'text-coral',
      border: 'border-coral/30',
      dot: 'bg-coral',
    },
    selesai: {
      label: 'Selesai',
      bg: 'bg-sea-green/15',
      text: 'text-sea-green',
      border: 'border-sea-green/40',
      dot: 'bg-sea-green',
    },
  };

  const config = statusConfig[normalizedStatus] || {
    label: status,
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-300',
    dot: 'bg-gray-400',
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs font-semibold';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border',
        config.bg,
        config.text,
        config.border,
        sizeClasses,
        className
      )}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};
