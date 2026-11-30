/**
 * Adaptee (GoF Adapter): stand-in for Facebook's share SDK, with its own
 * incompatible method shape that our code doesn't call directly.
 */
export class FacebookSdkClient {
  createShareDialogUrl(params: { link: string; quote?: string }): string {
    const query = new URLSearchParams({ u: params.link, quote: params.quote ?? '' });
    return `https://www.facebook.com/sharer/sharer.php?${query.toString()}`;
  }
}
