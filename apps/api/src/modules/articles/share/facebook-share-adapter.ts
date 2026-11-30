import type { SharePayload, ShareResult, SocialShareAdapter } from './social-share-adapter.interface.js';
import { FacebookSdkClient } from './vendor/facebook-sdk-client.js';

export class FacebookShareAdapter implements SocialShareAdapter {
  readonly network = 'facebook' as const;

  constructor(private readonly client: FacebookSdkClient = new FacebookSdkClient()) {}

  share(payload: SharePayload): ShareResult {
    const shareUrl = this.client.createShareDialogUrl({
      link: payload.url,
      quote: payload.summary ?? payload.title,
    });
    return { network: this.network, shareUrl };
  }
}
