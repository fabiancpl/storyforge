import { t } from '@/lib/i18n';

const instanceId = process.env.GREEN_API_INSTANCE_ID;
const apiToken = process.env.GREEN_API_TOKEN;

function toChatId(phone: string): string {
  // Green API expects "11234567890@c.us" (no leading +)
  const digits = phone.replace(/^\+/, '');
  return `${digits}@c.us`;
}

async function sendMessage(phone: string, message: string): Promise<void> {
  if (!instanceId || !apiToken) {
    throw new Error('GREEN_API_INSTANCE_ID and GREEN_API_TOKEN must be set');
  }

  const url = `https://api.green-api.com/waInstance${instanceId}/sendMessage/${apiToken}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatId: toChatId(phone), message }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Green API error ${res.status}: ${body}`);
  }
}

export async function sendNextChapterReady(
  phone: string,
  storyTitle: string,
  chapterNumber: number,
  storyUrl: string,
): Promise<void> {
  const message = t.whatsapp.nextChapterReady(storyTitle, chapterNumber) + `\n\n${storyUrl}`;
  await sendMessage(phone, message);
}

export async function sendNewStoryReady(phone: string, appUrl: string): Promise<void> {
  const message = t.whatsapp.newStoryReady + `\n\n${appUrl}/story/new`;
  await sendMessage(phone, message);
}
