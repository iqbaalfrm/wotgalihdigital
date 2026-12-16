import { execSync } from 'node:child_process';

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL;

function run(cmd, env = process.env) {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { stdio: 'inherit', env });
}

run('npx prisma generate');

if (dbUrl) {
  const env = { ...process.env, DATABASE_URL: dbUrl };
  // Sinkronkan skema Prisma ke database (Supabase) sebelum build.
  run('npx prisma db push --skip-generate', env);
  // Buat admin awal / seed awal jika database masih kosong.
  run('npx tsx prisma/bootstrap.ts', env);
} else {
  console.log('DATABASE_URL / POSTGRES_PRISMA_URL tidak tersedia, lewati db push.');
}

run('npx next build');
