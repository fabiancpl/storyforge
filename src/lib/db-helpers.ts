import { Genre as AppGenre } from '@/lib/types';
import { Genre as DbGenre } from '@prisma/client';

/** Map app "sci-fi" → Prisma enum "sci_fi" (Postgres can't store hyphens in enum values) */
export function toDbGenre(genre: AppGenre): DbGenre {
  if (genre === 'sci-fi') return DbGenre.sci_fi;
  return genre as DbGenre;
}

/** Map Prisma enum "sci_fi" → app "sci-fi" */
export function fromDbGenre(genre: DbGenre): AppGenre {
  if (genre === DbGenre.sci_fi) return 'sci-fi';
  return genre as AppGenre;
}
