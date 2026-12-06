import { ArticleAccessLevel } from '../entities/article-access-level.enum.js';
import { MediaType } from '../entities/media-type.enum.js';

export type ArticleContentKind = 'article' | 'quiz' | 'poll' | 'gallery';

export interface ArticleViewPayload {
  id: string;
  kind: ArticleContentKind;
  title: string;
  excerpt: string | null;
  accessLevel: ArticleAccessLevel;
  /** Set by PremiumContentProxy when access was denied; the fields below are omitted. */
  locked?: boolean;
  body?: string;
  media?: { type: MediaType; url: string; caption: string | null }[];
  poll?: { id: string; question: string; options: { id: string; label: string }[] };
  quiz?: {
    id: string;
    title: string;
    questions: { id: string; text: string; options: { id: string; label: string }[] }[];
  };
  /** Appended by AdInjectingDecorator; one entry per wrap. */
  ads?: AdCreative[];
  /** Set by SponsorLabelDecorator. */
  sponsorLabel?: string;
}

export interface AdCreative {
  campaignId: string;
  creativeUrl: string;
  targetUrl: string;
}

export type ArticlePreview = Pick<ArticleViewPayload, 'id' | 'kind' | 'title' | 'excerpt' | 'accessLevel'>;

/**
 * Component shared with the Decorator step (ArticleView -> AdInjectingDecorator,
 * SponsorLabelDecorator): every Factory Method product below implements it, so
 * decorators can wrap any of them interchangeably.
 */
export interface ArticleView {
  render(): ArticleViewPayload;
}
