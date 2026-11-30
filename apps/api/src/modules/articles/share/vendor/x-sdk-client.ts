/** Adaptee (GoF Adapter): stand-in for X's (Twitter) intent SDK. */
export class XSdkClient {
  buildTweetIntent(text: string, link: string): { intentUrl: string } {
    const query = new URLSearchParams({ text, url: link });
    return { intentUrl: `https://twitter.com/intent/tweet?${query.toString()}` };
  }
}
