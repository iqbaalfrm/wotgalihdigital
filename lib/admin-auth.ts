import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { normalizeAdminRole, type AdminRole } from '@/lib/roles';

export type AdminSessionInfo = {
  userId: string;
  nama: string;
  username: string;
  role: AdminRole;
};

export async function getAdminSession(): Promise<AdminSessionInfo | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const user = session.user as any;
  if (!user.id) return null;
  return {
    userId: String(user.id),
    nama: String(user.name || 'Perangkat Desa'),
    username: String(user.username || ''),
    role: normalizeAdminRole(user.role),
  };
}
