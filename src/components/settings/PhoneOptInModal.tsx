'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { updateUserProfile } from '@/lib/actions/user';
import { t } from '@/lib/i18n';
import { MessageCircle } from 'lucide-react';

const SESSION_KEY = 'phone-modal-shown';

interface PhoneOptInModalProps {
  hasPhone: boolean;
}

export function PhoneOptInModal({ hasPhone }: PhoneOptInModalProps) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Open once per browser session if the user has no phone set
  useEffect(() => {
    if (hasPhone) return;
    if (typeof sessionStorage === 'undefined') return;
    if (sessionStorage.getItem(SESSION_KEY)) return;
    setOpen(true);
  }, [hasPhone]);

  function dismiss() {
    sessionStorage.setItem(SESSION_KEY, '1');
    setOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const trimmed = phone.trim();
    if (!trimmed) {
      setError(t.phoneModal.invalidPhone);
      return;
    }

    setSaving(true);
    const result = await updateUserProfile({ phone: trimmed });
    setSaving(false);

    if ('error' in result) {
      setError(t.phoneModal.invalidPhone);
      return;
    }

    sessionStorage.setItem(SESSION_KEY, '1');
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) dismiss(); }}>
      <DialogContent showCloseButton={false} className="max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-green-500/15 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-green-400" />
            </div>
            <DialogTitle className="text-base font-semibold text-white">
              {t.phoneModal.title}
            </DialogTitle>
          </div>
          <DialogDescription className="text-zinc-400 text-sm">
            {t.phoneModal.description}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Input
              type="tel"
              placeholder={t.phoneModal.phonePlaceholder}
              value={phone}
              onChange={(e) => { setPhone(e.target.value); setError(''); }}
              autoFocus
              autoComplete="tel"
            />
            {error ? (
              <p className="text-xs text-red-400 mt-1.5">{error}</p>
            ) : (
              <p className="text-xs text-zinc-500 mt-1.5">{t.phoneModal.hint}</p>
            )}
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-green-600 hover:bg-green-500 text-white"
            >
              {saving ? '…' : t.phoneModal.enable}
            </Button>
            <button
              type="button"
              onClick={dismiss}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors py-1"
            >
              {t.phoneModal.later}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
