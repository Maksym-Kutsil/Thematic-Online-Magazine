/**
 * Plain-object fixtures for unit tests. Entity *types* are imported with
 * `import type` throughout this project's pattern tests so the actual
 * TypeORM-decorated classes are never loaded at runtime here — tests stay
 * fast and don't need a database.
 */
import type { ArticleAccessLevel } from '../modules/articles/entities/article-access-level.enum.js';
import type { ArticleStatus } from '../modules/articles/entities/article-status.enum.js';
import type { Article } from '../modules/articles/entities/article.entity.js';
import type { Category } from '../modules/categories/entities/category.entity.js';
import type { Issue } from '../modules/issues/entities/issue.entity.js';
import type { Collection } from '../modules/collections/entities/collection.entity.js';
import type { AdCampaignPlacement } from '../modules/ads/entities/ad-campaign-placement.enum.js';
import type { AdCampaign } from '../modules/ads/entities/ad-campaign.entity.js';
import type { Partner } from '../modules/partners/entities/partner.entity.js';

export function makeArticle(overrides: Partial<Article> = {}): Article {
  return {
    id: 'article-1',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    title: 'Test Article',
    slug: 'test-article',
    excerpt: 'A test excerpt',
    body: 'Full test body',
    status: 'published' as ArticleStatus,
    accessLevel: 'free' as ArticleAccessLevel,
    publishedAt: new Date('2026-01-01'),
    viewsCount: 0,
    authorId: 'author-1',
    author: undefined as never,
    categoryId: 'category-1',
    category: undefined as never,
    issueId: null,
    issue: null,
    media: [],
    ...overrides,
  } as Article;
}

export function makeCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: 'category-1',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    name: 'Travel',
    slug: 'travel',
    description: null,
    articles: [],
    ...overrides,
  } as Category;
}

export function makeIssue(overrides: Partial<Issue> = {}): Issue {
  return {
    id: 'issue-1',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    title: 'Issue of the Month: January',
    slug: 'issue-of-the-month-january',
    description: null,
    coverImageUrl: null,
    publishedAt: new Date('2026-01-01'),
    articles: [],
    ...overrides,
  } as Issue;
}

export function makeCollection(overrides: Partial<Collection> = {}): Collection {
  return {
    id: 'collection-1',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    userId: 'user-1',
    user: undefined as never,
    title: 'My favorites',
    description: null,
    isPublic: true,
    items: [],
    ...overrides,
  } as Collection;
}

export function makePartner(overrides: Partial<Partner> = {}): Partner {
  return {
    id: 'partner-1',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    name: 'Test Partner',
    logoUrl: null,
    websiteUrl: null,
    description: null,
    campaigns: [],
    ...overrides,
  } as Partner;
}

export function makeAdCampaign(overrides: Partial<AdCampaign> = {}): AdCampaign {
  return {
    id: 'campaign-1',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    partnerId: 'partner-1',
    partner: makePartner(),
    title: 'Test Campaign',
    creativeUrl: 'https://example.com/ad.png',
    targetUrl: 'https://example.com/landing',
    placement: 'article_inline' as AdCampaignPlacement,
    startDate: new Date('2026-01-01'),
    endDate: null,
    isActive: true,
    impressions: [],
    ...overrides,
  } as AdCampaign;
}
