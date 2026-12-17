const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("auth_token");
}

export function setToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem("auth_token", token);
  else window.localStorage.removeItem("auth_token");
}

export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {},
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : undefined;

  if (!response.ok) {
    const message = Array.isArray(data?.message) ? data.message.join(", ") : (data?.message ?? response.statusText);
    throw new ApiError(response.status, message);
  }

  return data as T;
}

export interface CurrentUser {
  id: string;
  email: string;
  displayName: string;
  role: "reader" | "author" | "admin";
}

export interface AuthResponse {
  accessToken: string;
  user: CurrentUser;
}

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  accessLevel: "free" | "premium";
  viewsCount: number;
  publishedAt: string | null;
  category: { id: string; name: string; slug: string };
}

export interface ArticleViewPayload {
  id: string;
  kind: "article" | "quiz" | "poll" | "gallery";
  title: string;
  excerpt: string | null;
  accessLevel: "free" | "premium";
  locked?: boolean;
  body?: string;
  media?: { type: "photo" | "video"; url: string; caption: string | null }[];
  poll?: { id: string; question: string; options: { id: string; label: string }[] };
  quiz?: {
    id: string;
    title: string;
    questions: { id: string; text: string; options: { id: string; label: string }[] }[];
  };
  ads?: { campaignId: string; creativeUrl: string; targetUrl: string }[];
  sponsorLabel?: string;
}

export interface CommentDto {
  id: string;
  articleId: string;
  userId: string;
  body: string;
  status: string;
  createdAt: string;
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface IssueDetail {
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  publishedAt: string | null;
  totalArticles: number;
  rubrics: { title: string; articleCount: number; articles: ArticleSummary[] }[];
}

export interface PollResult {
  totalVotes: number;
  options: { optionId: string; label: string; votes: number; percentage: number }[];
  winningOptionId: string | null;
}

export interface QuizResult {
  totalScore: number;
  averageScore: number;
  tier: { label: string; description: string | null } | null;
}

export interface SubscriptionDto {
  id: string;
  plan: "free" | "premium";
  status: string;
  startedAt: string;
  expiresAt: string | null;
}

export interface CollectionDto {
  id: string;
  title: string;
  description: string | null;
  isPublic: boolean;
}

export interface CollectionDetail {
  title: string;
  articleCount: number;
  articles: { id: string; slug: string; title: string; excerpt: string | null }[];
}

export type ArticleStatusValue = "draft" | "review" | "published" | "archived";
export type ArticleTransitionAction = "submit-for-review" | "publish" | "archive" | "revert-to-draft";

export interface ArticleAdminDto {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  status: ArticleStatusValue;
  accessLevel: "free" | "premium";
  publishedAt: string | null;
  viewsCount: number;
  authorId: string;
  categoryId: string;
  issueId: string | null;
  category: { id: string; name: string; slug: string };
}

export interface CreateArticleInput {
  title: string;
  slug: string;
  excerpt?: string;
  body: string;
  accessLevel: "free" | "premium";
  categoryId: string;
  issueId?: string;
}

export interface CommentModerationDto extends CommentDto {
  articleTitle: string;
}

export interface AdminReport {
  users: { total: number; byRole: Record<string, number> };
  articles: { total: number; byStatus: Record<string, number> };
  comments: { total: number; byStatus: Record<string, number> };
  subscriptions: { activePremium: number; totalRevenue: number };
  adImpressions: { views: number; clicks: number };
}

export interface NotificationFeedItem {
  message: string;
  read: boolean;
  createdAt: string;
}

export interface IssueSummary {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  publishedAt: string | null;
}

export interface CreateMonthlyIssueInput {
  year: number;
  month: number;
  description?: string;
  coverImageUrl?: string;
  publishNow?: boolean;
  sections: { categoryId: string; articleIds: string[] }[];
}

export interface PartnerDto {
  id: string;
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  description: string | null;
}

export type AdCampaignPlacementValue = "article_inline" | "sidebar" | "sponsor_label";

export interface AdCampaignDto {
  id: string;
  partnerId: string;
  partner?: PartnerDto;
  title: string;
  creativeUrl: string;
  targetUrl: string;
  placement: AdCampaignPlacementValue;
  startDate: string;
  endDate: string | null;
  isActive: boolean;
}

export interface CreateAdCampaignInput {
  partnerId: string;
  title: string;
  creativeUrl: string;
  targetUrl: string;
  placement: AdCampaignPlacementValue;
  startDate: string;
  endDate?: string;
  isActive?: boolean;
}

export const api = {
  register: (input: { email: string; password: string; displayName: string }) =>
    apiFetch<AuthResponse>("/auth/register", { method: "POST", body: input }),
  login: (input: { email: string; password: string }) =>
    apiFetch<AuthResponse>("/auth/login", { method: "POST", body: input }),
  me: () => apiFetch<CurrentUser & { sub: string; role: string }>("/auth/me"),

  listCategories: () => apiFetch<CategoryDto[]>("/categories"),
  listArticles: (category?: string) =>
    apiFetch<ArticleSummary[]>(`/articles${category ? `?category=${category}` : ""}`),
  getArticle: (slug: string) => apiFetch<ArticleViewPayload>(`/articles/${slug}`),
  getShareLinks: (slug: string, url: string) =>
    apiFetch<Record<string, string>>(`/articles/${slug}/share?url=${encodeURIComponent(url)}`),
  getRecommendations: (slug: string) => apiFetch<ArticleSummary[]>(`/articles/${slug}/recommendations`),

  listComments: (articleId: string) => apiFetch<CommentDto[]>(`/comments?articleId=${articleId}`),
  postComment: (input: { articleId: string; body: string; parentId?: string }) =>
    apiFetch<CommentDto>("/comments", { method: "POST", body: input }),

  listIssues: () => apiFetch<{ title: string; slug: string; coverImageUrl: string | null }[]>("/issues"),
  getIssue: (slug: string) => apiFetch<IssueDetail>(`/issues/${slug}`),

  getPoll: (id: string) =>
    apiFetch<{ id: string; question: string; options: { id: string; label: string }[] }>(`/polls/${id}`),
  votePoll: (id: string, optionId: string) =>
    apiFetch<unknown>(`/polls/${id}/vote`, { method: "POST", body: { optionId } }),
  getPollResults: (id: string) => apiFetch<PollResult>(`/polls/${id}/results`),

  getQuiz: (id: string) =>
    apiFetch<{
      id: string;
      title: string;
      questions: { id: string; text: string; options: { id: string; label: string }[] }[];
    }>(`/quizzes/${id}`),
  submitQuizAnswers: (id: string, answers: { questionId: string; optionId: string }[]) =>
    apiFetch<QuizResult>(`/quizzes/${id}/attempts`, { method: "POST", body: { answers } }),

  getMySubscription: () => apiFetch<SubscriptionDto | null>("/subscriptions/me"),
  checkout: (plan: "free" | "premium") =>
    apiFetch<{ subscription: SubscriptionDto }>("/subscriptions/checkout", { method: "POST", body: { plan } }),

  listMyCollections: () => apiFetch<CollectionDto[]>("/collections"),
  getCollection: (id: string) => apiFetch<CollectionDetail>(`/collections/${id}`),
  createCollection: (title: string) =>
    apiFetch<CollectionDto>("/collections", { method: "POST", body: { title } }),
  addToCollection: (collectionId: string, articleId: string) =>
    apiFetch<unknown>(`/collections/${collectionId}/items`, { method: "POST", body: { articleId } }),

  trackAdImpression: (input: { campaignId: string; articleId?: string; type: "view" | "click" }) =>
    apiFetch<unknown>("/ads/impressions", { method: "POST", body: input }),

  // Admin
  getAdminReports: () => apiFetch<AdminReport>("/admin/reports"),

  listArticlesAdmin: () => apiFetch<ArticleAdminDto[]>("/articles/admin/all"),
  createArticle: (input: CreateArticleInput) =>
    apiFetch<ArticleAdminDto>("/articles", { method: "POST", body: input }),
  updateArticle: (id: string, input: Partial<CreateArticleInput>) =>
    apiFetch<ArticleAdminDto>(`/articles/${id}`, { method: "PATCH", body: input }),
  transitionArticleStatus: (id: string, action: ArticleTransitionAction) =>
    apiFetch<ArticleAdminDto>(`/articles/${id}/status`, { method: "PATCH", body: { action } }),
  deleteArticle: (id: string) => apiFetch<void>(`/articles/${id}`, { method: "DELETE" }),

  createCategory: (input: { name: string; slug: string; description?: string }) =>
    apiFetch<CategoryDto>("/categories", { method: "POST", body: input }),
  updateCategory: (id: string, input: Partial<{ name: string; slug: string; description: string }>) =>
    apiFetch<CategoryDto>(`/categories/${id}`, { method: "PATCH", body: input }),
  deleteCategory: (id: string) => apiFetch<void>(`/categories/${id}`, { method: "DELETE" }),

  listIssuesAdmin: () => apiFetch<IssueSummary[]>("/issues"),
  createMonthlyIssue: (input: CreateMonthlyIssueInput) =>
    apiFetch<IssueSummary>("/issues/monthly", { method: "POST", body: input }),
  updateIssue: (id: string, input: Partial<{ title: string; description: string; coverImageUrl: string }>) =>
    apiFetch<IssueSummary>(`/issues/${id}`, { method: "PATCH", body: input }),
  deleteIssue: (id: string) => apiFetch<void>(`/issues/${id}`, { method: "DELETE" }),

  getNotificationFeed: () => apiFetch<NotificationFeedItem[]>("/subscriptions/notifications"),

  listPartnersAdmin: () => apiFetch<PartnerDto[]>("/partners"),
  createPartner: (input: { name: string; logoUrl?: string; websiteUrl?: string; description?: string }) =>
    apiFetch<PartnerDto>("/partners", { method: "POST", body: input }),
  updatePartner: (id: string, input: Partial<{ name: string; logoUrl: string; websiteUrl: string; description: string }>) =>
    apiFetch<PartnerDto>(`/partners/${id}`, { method: "PATCH", body: input }),
  deletePartner: (id: string) => apiFetch<void>(`/partners/${id}`, { method: "DELETE" }),

  listAdCampaignsAdmin: () => apiFetch<AdCampaignDto[]>("/ads/campaigns"),
  createAdCampaign: (input: CreateAdCampaignInput) =>
    apiFetch<AdCampaignDto>("/ads/campaigns", { method: "POST", body: input }),
  updateAdCampaign: (id: string, input: Partial<CreateAdCampaignInput>) =>
    apiFetch<AdCampaignDto>(`/ads/campaigns/${id}`, { method: "PATCH", body: input }),
  deleteAdCampaign: (id: string) => apiFetch<void>(`/ads/campaigns/${id}`, { method: "DELETE" }),

  listCommentsModeration: (status?: string) =>
    apiFetch<CommentModerationDto[]>(`/comments/moderation${status ? `?status=${status}` : ""}`),
  moderateComment: (id: string, status: string) =>
    apiFetch<CommentDto>(`/comments/${id}/status`, { method: "PATCH", body: { status } }),
  deleteComment: (id: string) => apiFetch<void>(`/comments/${id}`, { method: "DELETE" }),
};
