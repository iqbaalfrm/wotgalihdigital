export const ADMIN_ROLES = ['super_admin', 'operator', 'editor'] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ROLE_META: Record<
  AdminRole,
  { label: string; shortLabel: string; description: string }
> = {
  super_admin: {
    label: 'Administrator / Kepala Desa',
    shortLabel: 'Administrator',
    description:
      'Akses penuh: pengajuan surat, konten web, pengaturan, dan kelola pengguna admin.',
  },
  operator: {
    label: 'Operator Pelayanan',
    shortLabel: 'Operator Pelayanan',
    description:
      'Mengelola pengajuan surat warga: verifikasi, ubah status, cetak surat, dan export data.',
  },
  editor: {
    label: 'Editor Konten',
    shortLabel: 'Editor Konten',
    description:
      'Mengelola konten publik: berita, agenda, produk hukum, dan informasi publik.',
  },
};

export const ROLE_OPTIONS = ADMIN_ROLES.map((role) => ({
  value: role,
  label: ROLE_META[role].label,
  description: ROLE_META[role].description,
}));

/** Normalisasi role dari database lama (mis. "perangkat_desa") ke role baru. */
export function normalizeAdminRole(role?: string | null): AdminRole {
  switch (role) {
    case 'super_admin':
    case 'admin':
    case 'kepala_desa':
    case 'perangkat_desa':
      return 'super_admin';
    case 'operator':
    case 'operator_pelayanan':
      return 'operator';
    case 'editor':
    case 'editor_konten':
      return 'editor';
    default:
      return 'operator';
  }
}

export function canManagePengajuan(role: AdminRole): boolean {
  return role === 'super_admin' || role === 'operator';
}

export function canManageKonten(role: AdminRole): boolean {
  return role === 'super_admin' || role === 'editor';
}

export function canManageUsers(role: AdminRole): boolean {
  return role === 'super_admin';
}
