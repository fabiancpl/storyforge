import * as twilio from '@/lib/whatsapp-providers/twilio';
import * as greenApi from '@/lib/whatsapp-providers/green-api';

// Set WHATSAPP_PROVIDER=green-api to use Green API; defaults to twilio
const provider = process.env.WHATSAPP_PROVIDER ?? 'twilio';

function getProvider() {
  if (provider === 'green-api') return greenApi;
  return twilio;
}

export async function sendNextChapterReady(
  phone: string,
  storyTitle: string,
  chapterNumber: number,
  storyUrl: string,
): Promise<void> {
  await getProvider().sendNextChapterReady(phone, storyTitle, chapterNumber, storyUrl);
}

export async function sendNewStoryReady(phone: string, appUrl: string): Promise<void> {
  await getProvider().sendNewStoryReady(phone, appUrl);
}
