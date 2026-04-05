'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// E.164-ish: must start with +, then 7–15 digits (no spaces/dashes)
const PHONE_RE = /^\+[1-9]\d{6,14}$/;

function normalizePhone(raw: string): string {
  // Strip everything except leading + and digits
  return '+' + raw.replace(/^\+/, '').replace(/\D/g, '');
}

export async function updateUserProfile(data: {
  name?: string;
  phone?: string;
}): Promise<{ success: true } | { error: string }> {
  const session = await auth();
  if (!session) return { error: 'Not authenticated' };

  const update: { name?: string; phone?: string | null } = {};

  if (data.name !== undefined) {
    const trimmed = data.name.trim();
    if (trimmed.length === 0) return { error: 'Name cannot be empty' };
    if (trimmed.length > 100) return { error: 'Name must be under 100 characters' };
    update.name = trimmed;
  }

  if (data.phone !== undefined) {
    if (data.phone === '') {
      update.phone = null;
    } else {
      const normalized = normalizePhone(data.phone);
      if (!PHONE_RE.test(normalized)) {
        return { error: 'invalid_phone' };
      }
      update.phone = normalized;
    }
  }

  if (Object.keys(update).length === 0) return { success: true };

  await prisma.user.update({
    where: { id: session.user.id },
    data: update,
  });

  return { success: true };
}
