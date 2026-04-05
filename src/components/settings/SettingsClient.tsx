'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { updateUserProfile } from '@/lib/actions/user';
import { t } from '@/lib/i18n';
import { Check } from 'lucide-react';

interface SettingsClientProps {
  initialName: string;
  initialPhone: string;
}

export function SettingsClient({ initialName, initialPhone }: SettingsClientProps) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const isDirty = name !== initialName || phone !== initialPhone;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNameError('');
    setPhoneError('');
    setSaved(false);

    let hasError = false;

    if (!name.trim()) {
      setNameError(t.settings.nameEmpty);
      hasError = true;
    } else if (name.trim().length > 100) {
      setNameError(t.settings.nameTooLong);
      hasError = true;
    }

    if (hasError) return;

    setSaving(true);
    const result = await updateUserProfile({
      name: name !== initialName ? name : undefined,
      phone: phone !== initialPhone ? phone : undefined,
    });
    setSaving(false);

    if ('error' in result) {
      if (result.error === 'invalid_phone') {
        setPhoneError(t.settings.invalidPhone);
      } else if (result.error === 'Name cannot be empty') {
        setNameError(t.settings.nameEmpty);
      } else if (result.error === 'Name must be under 100 characters') {
        setNameError(t.settings.nameTooLong);
      }
      return;
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Profile */}
      <Card className="bg-zinc-900/60 border-white/10">
        <CardHeader>
          <h2 className="text-sm font-semibold text-white">{t.settings.profile}</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">{t.settings.namLabel}</label>
            <Input
              value={name}
              onChange={(e) => { setName(e.target.value); setNameError(''); setSaved(false); }}
              placeholder={t.settings.namePlaceholder}
              autoComplete="name"
            />
            {nameError ? (
              <p className="text-xs text-red-400">{nameError}</p>
            ) : (
              <p className="text-xs text-zinc-600">{t.settings.nameNote}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="bg-zinc-900/60 border-white/10">
        <CardHeader>
          <h2 className="text-sm font-semibold text-white">{t.settings.notifications}</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">{t.settings.phoneLabel}</label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => { setPhone(e.target.value); setPhoneError(''); setSaved(false); }}
              placeholder={t.settings.phonePlaceholder}
              autoComplete="tel"
            />
            {phoneError ? (
              <p className="text-xs text-red-400">{phoneError}</p>
            ) : phone ? (
              <p className="text-xs text-zinc-600">{t.settings.phoneNote}</p>
            ) : (
              <p className="text-xs text-zinc-600">{t.settings.phoneEmpty}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button
          type="submit"
          disabled={saving || !isDirty}
          className="bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-40"
        >
          {saving ? t.settings.saving : t.settings.save}
        </Button>
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-green-400">
            <Check className="w-4 h-4" />
            {t.settings.saved}
          </span>
        )}
      </div>
    </form>
  );
}
