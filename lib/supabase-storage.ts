import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let storageClient: SupabaseClient | null = null;

export function isStorageConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function getStorageClient(): SupabaseClient {
  if (!isStorageConfigured()) {
    throw new Error('Supabase Storage belum dikonfigurasi.');
  }

  if (!storageClient) {
    storageClient = createClient(
      process.env.SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  }

  return storageClient;
}

export function getBucketName(): string {
  return process.env.SUPABASE_BUCKET || 'lampiran';
}

/** Pastikan bucket lampiran ada; buat otomatis (private) bila belum tersedia. */
export async function ensureBucketExists(): Promise<void> {
  const supabase = getStorageClient();
  const bucket = getBucketName();
  const { error: getError } = await supabase.storage.getBucket(bucket);
  if (!getError) return;
  const { error: createError } = await supabase.storage.createBucket(bucket, {
    public: false,
  });
  if (createError && !/already exists|duplicate/i.test(createError.message)) {
    throw new Error('Gagal menyiapkan bucket lampiran: ' + createError.message);
  }
}

export interface SignedLampiran {
  path: string;
  url: string | null;
}

export async function createSignedLampiranUrls(
  paths: string[],
  expiresInSeconds = 600
): Promise<SignedLampiran[]> {
  if (paths.length === 0) {
    return [];
  }

  if (!isStorageConfigured()) {
    return paths.map((path) => ({ path, url: null }));
  }

  try {
    const supabase = getStorageClient();
    const { data, error } = await supabase.storage
      .from(getBucketName())
      .createSignedUrls(paths, expiresInSeconds);

    if (error || !data) {
      return paths.map((path) => ({ path, url: null }));
    }

    return paths.map((path) => {
      const match = data.find((item) => item.path === path);
      return { path, url: match?.signedUrl ?? null };
    });
  } catch (error) {
    console.error('Error creating signed lampiran URLs:', error);
    return paths.map((path) => ({ path, url: null }));
  }
}
