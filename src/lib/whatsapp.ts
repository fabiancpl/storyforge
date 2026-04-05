import twilio from 'twilio';
import { t } from '@/lib/i18n';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const from = process.env.TWILIO_WHATSAPP_FROM; // e.g. "whatsapp:+14155238886"

function getClient() {
  if (!accountSid || !authToken) {
    throw new Error('TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN must be set');
  }
  return twilio(accountSid, authToken);
}

function toWhatsApp(phone: string): string {
  return phone.startsWith('whatsapp:') ? phone : `whatsapp:${phone}`;
}

export async function sendNextChapterReady(
  phone: string,
  storyTitle: string,
  chapterNumber: number,
  storyUrl: string,
): Promise<void> {
  if (!from) throw new Error('TWILIO_WHATSAPP_FROM must be set');

  const message = t.whatsapp.nextChapterReady(storyTitle, chapterNumber) + `\n\n${storyUrl}`;

  await getClient().messages.create({
    from: toWhatsApp(from),
    to: toWhatsApp(phone),
    body: message,
  });
}

export async function sendNewStoryReady(
  phone: string,
  appUrl: string,
): Promise<void> {
  if (!from) throw new Error('TWILIO_WHATSAPP_FROM must be set');

  const message = t.whatsapp.newStoryReady + `\n\n${appUrl}/story/new`;

  await getClient().messages.create({
    from: toWhatsApp(from),
    to: toWhatsApp(phone),
    body: message,
  });
}
