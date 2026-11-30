export interface SharePayload {
  title: string;
  url: string;
  summary?: string;
}

export interface ShareResult {
  network: string;
  shareUrl: string;
}

/**
 * Target (GoF Adapter): the uniform interface our code calls, regardless of
 * which social network's (incompatible) SDK sits behind it.
 */
export interface SocialShareAdapter {
  readonly network: 'facebook' | 'x' | 'telegram';
  share(payload: SharePayload): ShareResult;
}
