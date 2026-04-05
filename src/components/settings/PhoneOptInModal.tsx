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
import { Check } from 'lucide-react';

const SESSION_KEY = 'phone-modal-shown';

interface PhoneOptInModalProps {
  hasPhone: boolean;
}

export function PhoneOptInModal({ hasPhone }: PhoneOptInModalProps) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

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

    setSaved(true);
    setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, '1');
      setOpen(false);
    }, 800);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) dismiss(); }}>
      <DialogContent showCloseButton={false} className="max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-purple-500/15 flex items-center justify-center flex-shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-purple-400" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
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
              className="w-full bg-purple-600 hover:bg-purple-500 text-white"
            >
              {saved ? (
                <span className="flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" />
                  {t.phoneModal.saved}
                </span>
              ) : saving ? t.phoneModal.saving : t.phoneModal.enable}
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
