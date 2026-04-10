import { defineConfig, env } from 'prisma/config';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local for local dev; on Vercel, env vars are already in process.env.
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  // Use direct connection for local Prisma CLI (bypasses pgbouncer).
  // Omitted on Vercel where prisma generate runs without a DB connection.
  ...(process.env.DATABASE_URL_DIRECT ? {
    datasource: { url: env('DATABASE_URL_DIRECT') },
  } : {}),
});
