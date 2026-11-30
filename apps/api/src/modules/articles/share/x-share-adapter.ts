import type { SharePayload, ShareResult, SocialShareAdapter } from './social-share-adapter.interface.js';
import { XSdkClient } from './vendor/x-sdk-client.js';

export class XShareAdapter implements SocialShareAdapter {
  readonly network = 'x' as const;

  constructor(private readonly client: XSdkClient = new XSdkClient()) {}

  share(payload: SharePayload): ShareResult {
    const { intentUrl } = this.client.buildTweetIntent(payload.title, payload.url);
    return { network: this.network, shareUrl: intentUrl };
  }
}
