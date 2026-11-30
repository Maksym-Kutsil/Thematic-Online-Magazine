/** Adaptee (GoF Adapter): stand-in for Telegram's share-link SDK. */
export class TelegramSdkClient {
  generateShareLink(options: { shareUrl: string; caption: string }): string {
    const query = new URLSearchParams({ url: options.shareUrl, text: options.caption });
    return `https://t.me/share/url?${query.toString()}`;
  }
}
