import { defineConfig, env } from 'prisma/config';
import dotenv from 'dotenv';
import path from 'path';

// Prisma CLI doesn't load .env.local (that's a Next.js convention), so load it explicitly.
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  // Direct connection string used by Prisma Migrate (bypasses pgbouncer)
  datasource: {
    url: env('DATABASE_URL_DIRECT'),
  },
});
