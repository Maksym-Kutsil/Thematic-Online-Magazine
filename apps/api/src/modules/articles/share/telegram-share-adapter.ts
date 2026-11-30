import type { SharePayload, ShareResult, SocialShareAdapter } from './social-share-adapter.interface.js';
import { TelegramSdkClient } from './vendor/telegram-sdk-client.js';

export class TelegramShareAdapter implements SocialShareAdapter {
  readonly network = 'telegram' as const;

  constructor(private readonly client: TelegramSdkClient = new TelegramSdkClient()) {}

  share(payload: SharePayload): ShareResult {
    const shareUrl = this.client.generateShareLink({
      shareUrl: payload.url,
      caption: payload.summary ?? payload.title,
    });
    return { network: this.network, shareUrl };
  }
}
