import {
  BannerSlide,
  CommentItem,
  ForumReply,
  ForumTopic,
  NewsArticle,
  PortalState,
  VideoItem,
} from '../types';
import { INITIAL_PORTAL_STATE } from '../data/seedData';

const STORAGE_KEY = 'gemeosgames_portal_state_v1';

const RAW_SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const RAW_SUPABASE_KEY = (
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ??
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ??
  ''
).trim();

function getValidatedSupabaseConfig(): { url: string; apiKey: string } | null {
  if (!RAW_SUPABASE_URL || !RAW_SUPABASE_KEY) {
    return null;
  }
  try {
    const parsed = new URL(RAW_SUPABASE_URL);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    return {
      url: parsed.origin,
      apiKey: RAW_SUPABASE_KEY,
    };
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  return getValidatedSupabaseConfig() !== null;
}

function buildSupabaseHeaders(apiKey: string, prefer?: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    'Content-Type': 'application/json',
    Prefer: prefer ?? 'return=representation',
  };

  // Modern Supabase publishable keys (`sb_publishable_*`) are opaque tokens, not JWTs.
  // Passing them in `Authorization: Bearer` triggers PostgREST JWT validation errors.
  const isLegacyJwt = !apiKey.startsWith('sb_') && apiKey.split('.').length === 3;
  if (isLegacyJwt) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return headers;
}

async function supabaseRequest<T>(
  tablePath: string,
  options?: { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown; prefer?: string }
): Promise<T | null> {
  const cfg = getValidatedSupabaseConfig();
  if (!cfg) return null;

  try {
    const response = await fetch(`${cfg.url}/rest/v1/${tablePath}`, {
      method: options?.method ?? 'GET',
      headers: buildSupabaseHeaders(cfg.apiKey, options?.prefer),
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    if (!response.ok) {
      return null;
    }
    const text = await response.text();
    return text ? (JSON.parse(text) as T) : ([] as unknown as T);
  } catch {
    return null;
  }
}

function formatRelativePt(isoString: unknown): string {
  if (typeof isoString !== 'string' || !isoString) return 'Recente';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recente';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return 'Agora mesmo';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `Há ${diffMinutes} min`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Há ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Há 1 dia';
  if (diffDays < 30) return `Há ${diffDays} dias`;
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function loadLocalState(): PortalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PORTAL_STATE;
    const parsed = JSON.parse(raw) as Partial<PortalState>;
    return {
      ...INITIAL_PORTAL_STATE,
      ...parsed,
      videos: Array.isArray(parsed.videos) && parsed.videos.length > 0 ? parsed.videos : INITIAL_PORTAL_STATE.videos,
      news: Array.isArray(parsed.news) && parsed.news.length > 0 ? parsed.news : INITIAL_PORTAL_STATE.news,
      comments: Array.isArray(parsed.comments) ? parsed.comments : INITIAL_PORTAL_STATE.comments,
      forumTopics:
        Array.isArray(parsed.forumTopics) && parsed.forumTopics.length > 0
          ? parsed.forumTopics
          : INITIAL_PORTAL_STATE.forumTopics,
      bannerSlides:
        Array.isArray(parsed.bannerSlides) && parsed.bannerSlides.length > 0
          ? parsed.bannerSlides
          : INITIAL_PORTAL_STATE.bannerSlides,
    };
  } catch {
    return INITIAL_PORTAL_STATE;
  }
}

export function saveLocalState(state: PortalState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function toVideoPayload(video: VideoItem) {
  return {
    id: video.id,
    title: video.title,
    description: video.description,
    category: video.category,
    series: video.series,
    duration: video.duration,
    views: video.views,
    likes: video.likes,
    published_at: video.publishedAt,
    author: video.author,
    artwork_theme: video.artworkTheme,
    youtube_id: video.youtubeId ?? null,
    featured: Boolean(video.featured),
  };
}

function toNewsPayload(article: NewsArticle) {
  return {
    id: article.id,
    title: article.title,
    summary: article.summary,
    content: article.content.join('\n\n'),
    category: article.category,
    author: article.author,
    published_at: article.publishedAt,
    read_time: article.readTime,
    likes: article.likes,
    artwork_theme: article.artworkTheme,
    featured: Boolean(article.featured),
  };
}

function toCommentPayload(comment: CommentItem) {
  return {
    id: comment.id,
    target_type: comment.targetType,
    target_id: comment.targetId,
    parent_id: comment.parentId ?? null,
    author_name: comment.authorName,
    author_role: comment.authorRole,
    body: comment.body,
    likes: comment.likes,
  };
}

function toTopicPayload(topic: ForumTopic) {
  return {
    id: topic.id,
    title: topic.title,
    body: topic.body,
    category: topic.category,
    author_name: topic.authorName,
    author_role: topic.authorRole,
    upvotes: topic.upvotes,
    pinned: Boolean(topic.pinned),
  };
}

function toReplyPayload(reply: ForumReply) {
  return {
    id: reply.id,
    topic_id: reply.topicId,
    author_name: reply.authorName,
    author_role: reply.authorRole,
    body: reply.body,
    upvotes: reply.upvotes,
  };
}

function toBannerSlidePayload(slide: BannerSlide) {
  return {
    id: slide.id,
    kicker: slide.kicker,
    title: slide.title,
    description: slide.description,
    cta_label: slide.ctaLabel,
    cta_action: slide.ctaAction,
    theme: slide.theme,
    image_url: slide.imageUrl ?? null,
    version_label: slide.versionLabel,
    highlights: slide.highlights,
  };
}

async function seedEmptyTables(params: {
  videosEmpty: boolean;
  newsEmpty: boolean;
  commentsEmpty: boolean;
  topicsEmpty: boolean;
  repliesEmpty: boolean;
  bannersEmpty: boolean;
}): Promise<void> {
  const upsertPrefer = 'resolution=ignore-duplicates,return=minimal';
  const tasks: Array<Promise<unknown>> = [];

  if (params.videosEmpty) {
    tasks.push(
      supabaseRequest('videos', {
        method: 'POST',
        prefer: upsertPrefer,
        body: INITIAL_PORTAL_STATE.videos.map(toVideoPayload),
      })
    );
  }
  if (params.newsEmpty) {
    tasks.push(
      supabaseRequest('news_articles', {
        method: 'POST',
        prefer: upsertPrefer,
        body: INITIAL_PORTAL_STATE.news.map(toNewsPayload),
      })
    );
  }
  if (params.commentsEmpty) {
    tasks.push(
      supabaseRequest('comments', {
        method: 'POST',
        prefer: upsertPrefer,
        body: INITIAL_PORTAL_STATE.comments.map(toCommentPayload),
      })
    );
  }
  if (params.bannersEmpty) {
    tasks.push(
      supabaseRequest('banner_slides', {
        method: 'POST',
        prefer: upsertPrefer,
        body: INITIAL_PORTAL_STATE.bannerSlides.map(toBannerSlidePayload),
      })
    );
  }

  // Insert forum topics before replies so foreign-key references always resolve
  if (params.topicsEmpty) {
    await supabaseRequest('forum_topics', {
      method: 'POST',
      prefer: upsertPrefer,
      body: INITIAL_PORTAL_STATE.forumTopics.map(toTopicPayload),
    });
  }
  if (params.repliesEmpty) {
    const initialReplies = INITIAL_PORTAL_STATE.forumTopics.flatMap((t) => t.replies);
    if (initialReplies.length > 0) {
      tasks.push(
        supabaseRequest('forum_replies', {
          method: 'POST',
          prefer: upsertPrefer,
          body: initialReplies.map(toReplyPayload),
        })
      );
    }
  }

  await Promise.all(tasks);
}

export async function hydrateFromSupabase(fallback: PortalState): Promise<PortalState> {
  if (!isSupabaseConfigured()) {
    return fallback;
  }

  const [videosRows, newsRows, commentsRows, topicsRows, repliesRows, bannerRows] = await Promise.all([
    supabaseRequest<Array<Record<string, unknown>>>('videos?select=*&order=created_at.desc'),
    supabaseRequest<Array<Record<string, unknown>>>('news_articles?select=*&order=created_at.desc'),
    supabaseRequest<Array<Record<string, unknown>>>('comments?select=*&order=created_at.desc'),
    supabaseRequest<Array<Record<string, unknown>>>('forum_topics?select=*&order=created_at.desc'),
    supabaseRequest<Array<Record<string, unknown>>>('forum_replies?select=*&order=created_at.asc'),
    supabaseRequest<Array<Record<string, unknown>>>('banner_slides?select=*&order=created_at.asc'),
  ]);

  // If tables exist (HTTP 200) and are newly created & empty, seed initial content once
  const shouldSeed =
    (videosRows !== null && videosRows.length === 0) ||
    (newsRows !== null && newsRows.length === 0) ||
    (commentsRows !== null && commentsRows.length === 0) ||
    (topicsRows !== null && topicsRows.length === 0) ||
    (repliesRows !== null && repliesRows.length === 0) ||
    (bannerRows !== null && bannerRows.length === 0);

  if (shouldSeed) {
    void seedEmptyTables({
      videosEmpty: videosRows !== null && videosRows.length === 0,
      newsEmpty: newsRows !== null && newsRows.length === 0,
      commentsEmpty: commentsRows !== null && commentsRows.length === 0,
      topicsEmpty: topicsRows !== null && topicsRows.length === 0,
      repliesEmpty: repliesRows !== null && repliesRows.length === 0,
      bannersEmpty: bannerRows !== null && bannerRows.length === 0,
    });
  }

  const seedVideoMap = new Map(INITIAL_PORTAL_STATE.videos.map((v) => [v.id, v]));

  const videos: VideoItem[] =
    videosRows && videosRows.length > 0
      ? videosRows.map((row) => {
          const id = String(row.id);
          const seedMatch = seedVideoMap.get(id);
          const safeYoutubeId = row.youtube_id ? extractYouTubeId(String(row.youtube_id)) : undefined;
          return {
            id,
            title: String(row.title),
            description: String(row.description),
            category: row.category as VideoItem['category'],
            series: String(row.series || 'Canal GêmeosGames'),
            duration: String(row.duration || '15:00'),
            durationSeconds: parseDurationToSeconds(String(row.duration || '15:00')),
            views: Number(row.views || 0),
            likes: Number(row.likes || 0),
            publishedAt: String(row.published_at || 'Recente'),
            author: String(row.author || 'GêmeosGames'),
            artworkTheme: (row.artwork_theme as VideoItem['artworkTheme']) || 'twins-duel',
            youtubeId: safeYoutubeId,
            featured: Boolean(row.featured),
            chapters: seedMatch?.chapters ?? [{ time: '00:00', seconds: 0, label: 'Início do vídeo' }],
          };
        })
      : fallback.videos;

  const news: NewsArticle[] =
    newsRows && newsRows.length > 0
      ? newsRows.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          summary: String(row.summary),
          content: String(row.content || '')
            .split('\n\n')
            .filter(Boolean),
          category: row.category as NewsArticle['category'],
          author: String(row.author || 'GêmeosGames'),
          publishedAt: String(row.published_at || 'Recente'),
          readTime: String(row.read_time || '3 min de leitura'),
          likes: Number(row.likes || 0),
          artworkTheme: (row.artwork_theme as NewsArticle['artworkTheme']) || 'championship',
          featured: Boolean(row.featured),
        }))
      : fallback.news;

  const comments: CommentItem[] =
    commentsRows && commentsRows.length > 0
      ? commentsRows.map((row) => ({
          id: String(row.id),
          targetType:
            row.target_type === 'news' ? 'news' : row.target_type === 'mod' ? 'mod' : 'video',
          targetId: String(row.target_id),
          parentId: row.parent_id ? String(row.parent_id) : undefined,
          authorName: String(row.author_name),
          authorRole: row.author_role === 'creator' ? 'creator' : 'subscriber',
          body: String(row.body),
          likes: Number(row.likes || 0),
          createdAt: formatRelativePt(row.created_at),
        }))
      : fallback.comments;

  const repliesByTopic = new Map<string, ForumReply[]>();
  if (repliesRows) {
    for (const row of repliesRows) {
      const topicId = String(row.topic_id);
      const list = repliesByTopic.get(topicId) ?? [];
      list.push({
        id: String(row.id),
        topicId,
        authorName: String(row.author_name),
        authorRole: row.author_role === 'creator' ? 'creator' : 'subscriber',
        body: String(row.body),
        upvotes: Number(row.upvotes || 0),
        createdAt: formatRelativePt(row.created_at),
      });
      repliesByTopic.set(topicId, list);
    }
  }

  const forumTopics: ForumTopic[] =
    topicsRows && topicsRows.length > 0
      ? topicsRows.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          body: String(row.body),
          category: row.category as ForumTopic['category'],
          authorName: String(row.author_name),
          authorRole: row.author_role === 'creator' ? 'creator' : 'subscriber',
          upvotes: Number(row.upvotes || 1),
          pinned: Boolean(row.pinned),
          createdAt: formatRelativePt(row.created_at),
          replies: repliesByTopic.get(String(row.id)) ?? [],
        }))
      : fallback.forumTopics;

  const bannerSlides: BannerSlide[] =
    bannerRows && bannerRows.length > 0
      ? bannerRows.map((row) => ({
          id: String(row.id),
          kicker: String(row.kicker || 'Mod de Minecraft'),
          title: String(row.title),
          description: String(row.description),
          ctaLabel: String(row.cta_label || 'Explorar novidades'),
          ctaAction:
            row.cta_action === 'forum'
              ? 'forum'
              : row.cta_action === 'videos'
                ? 'videos'
                : 'mod-details',
          theme: (row.theme as BannerSlide['theme']) || 'mc-dimension',
          imageUrl: row.image_url ? validateHttpsImageUrl(String(row.image_url)) : undefined,
          versionLabel: String(row.version_label || 'Minecraft 1.21'),
          highlights: Array.isArray(row.highlights)
            ? row.highlights.map((h) => String(h))
            : [],
        }))
      : fallback.bannerSlides;

  return {
    ...fallback,
    videos,
    news,
    comments,
    forumTopics,
    bannerSlides,
  };
}

export async function syncNewVideoToSupabase(video: VideoItem): Promise<void> {
  await supabaseRequest('videos', {
    method: 'POST',
    body: toVideoPayload(video),
  });
}

export async function syncVideoStatsToSupabase(
  videoId: string,
  patch: { views?: number; likes?: number }
): Promise<void> {
  await supabaseRequest(`videos?id=eq.${encodeURIComponent(videoId)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: patch,
  });
}

export async function syncNewNewsToSupabase(article: NewsArticle): Promise<void> {
  await supabaseRequest('news_articles', {
    method: 'POST',
    body: toNewsPayload(article),
  });
}

export async function syncNewsLikesToSupabase(articleId: string, likes: number): Promise<void> {
  await supabaseRequest(`news_articles?id=eq.${encodeURIComponent(articleId)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: { likes },
  });
}

export async function syncNewCommentToSupabase(comment: CommentItem): Promise<void> {
  await supabaseRequest('comments', {
    method: 'POST',
    body: toCommentPayload(comment),
  });
}

export async function syncCommentLikesToSupabase(commentId: string, likes: number): Promise<void> {
  await supabaseRequest(`comments?id=eq.${encodeURIComponent(commentId)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: { likes },
  });
}

export async function syncNewTopicToSupabase(topic: ForumTopic): Promise<void> {
  await supabaseRequest('forum_topics', {
    method: 'POST',
    body: toTopicPayload(topic),
  });
}

export async function syncTopicUpvotesToSupabase(topicId: string, upvotes: number): Promise<void> {
  await supabaseRequest(`forum_topics?id=eq.${encodeURIComponent(topicId)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: { upvotes },
  });
}

export async function syncNewReplyToSupabase(reply: ForumReply): Promise<void> {
  await supabaseRequest('forum_replies', {
    method: 'POST',
    body: toReplyPayload(reply),
  });
}

export async function syncReplyUpvotesToSupabase(replyId: string, upvotes: number): Promise<void> {
  await supabaseRequest(`forum_replies?id=eq.${encodeURIComponent(replyId)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: { upvotes },
  });
}

export async function syncNewBannerSlideToSupabase(slide: BannerSlide): Promise<void> {
  await supabaseRequest('banner_slides', {
    method: 'POST',
    body: toBannerSlidePayload(slide),
  });
}

export async function syncDeleteBannerSlideFromSupabase(slideId: string): Promise<void> {
  await supabaseRequest(`banner_slides?id=eq.${encodeURIComponent(slideId)}`, {
    method: 'DELETE',
    prefer: 'return=minimal',
  });
}

export function validateHttpsImageUrl(input: string): string | undefined {
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * Strictly validates YouTube URLs or 11-character IDs to prevent unsafe iframe sources.
 */
export function extractYouTubeId(input: string): string | undefined {
  const trimmed = input.trim();
  if (!trimmed) return undefined;

  const idRegex = /^[a-zA-Z0-9_-]{11}$/;
  if (idRegex.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return undefined;
    }
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'];
    if (!allowedHosts.includes(host)) {
      return undefined;
    }

    let candidate = '';
    if (host === 'youtu.be') {
      candidate = parsed.pathname.replace(/^\//, '').split('/')[0] ?? '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      candidate = parsed.pathname.replace('/shorts/', '').split('/')[0] ?? '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      candidate = parsed.pathname.replace('/embed/', '').split('/')[0] ?? '';
    } else {
      candidate = parsed.searchParams.get('v') ?? '';
    }

    return idRegex.test(candidate) ? candidate : undefined;
  } catch {
    return undefined;
  }
}

export function parseDurationToSeconds(duration: string): number {
  const parts = duration
    .trim()
    .split(':')
    .map((n) => Number.parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return 900;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 900;
}

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCompactPt(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace('.', ',')} mi`;
  }
  if (value >= 1_000) {
    const k = value / 1_000;
    return `${k >= 100 ? Math.round(k) : k.toFixed(1).replace('.', ',')} mil`;
  }
  return value.toLocaleString('pt-BR');
}
