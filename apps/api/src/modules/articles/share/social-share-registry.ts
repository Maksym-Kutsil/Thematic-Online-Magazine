import { FacebookShareAdapter } from './facebook-share-adapter.js';
import type { SocialShareAdapter } from './social-share-adapter.interface.js';
import { TelegramShareAdapter } from './telegram-share-adapter.js';
import { XShareAdapter } from './x-share-adapter.js';

const adapters: SocialShareAdapter[] = [new FacebookShareAdapter(), new XShareAdapter(), new TelegramShareAdapter()];

/** All networks, exposed through the same SocialShareAdapter Target interface. */
export function getSocialShareAdapters(): SocialShareAdapter[] {
  return adapters;
}
