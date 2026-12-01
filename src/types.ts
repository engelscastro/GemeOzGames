export type ArtworkTheme =
  | 'official-banner'
  | 'twins-duel'
  | 'coop-horror'
  | 'battle-arena'
  | 'retro-speedrun'
  | 'setup-studio'
  | 'open-world'
  | 'championship';

export type VideoCategory =
  | 'Desafios 1v1'
  | 'Séries Co-op'
  | 'Terror'
  | 'Setup & Bastidores'
  | 'Lives & Cortes';

export type NewsCategory =
  | 'Lançamentos'
  | 'Campeonatos'
  | 'Bastidores'
  | 'Agenda';

export type ForumCategory =
  | 'Sugestões de Jogos'
  | 'Teorias & Lore'
  | 'Procurando Duo'
  | 'Setup & Hardware'
  | 'Pergunte aos Gêmeos';

export type AuthorRole = 'creator' | 'subscriber';

export interface UserProfile {
  name: string;
  handle: string;
  role: AuthorRole;
  twinSide?: 'blue' | 'magenta';
}

export interface VideoChapter {
  time: string;
  seconds: number;
  label: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  category: VideoCategory;
  series: string;
  duration: string;
  durationSeconds: number;
  views: number;
  likes: number;
  publishedAt: string;
  author: string;
  artworkTheme: ArtworkTheme;
  youtubeId?: string;
  featured?: boolean;
  chapters: VideoChapter[];
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string[];
  category: NewsCategory;
  author: string;
  publishedAt: string;
  readTime: string;
  likes: number;
  artworkTheme: ArtworkTheme;
  featured?: boolean;
}

export type ModSlideTheme = 'mc-dimension' | 'mc-biomes' | 'mc-boss' | 'mc-beta';

export interface BannerSlide {
  id: string;
  kicker: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaAction: 'mod-details' | 'forum' | 'videos';
  theme: ModSlideTheme;
  imageUrl?: string;
  versionLabel: string;
  highlights: string[];
}

export interface CommentItem {
  id: string;
  targetType: 'video' | 'news' | 'mod';
  targetId: string;
  parentId?: string;
  authorName: string;
  authorRole: AuthorRole;
  body: string;
  likes: number;
  createdAt: string;
}

export interface ForumReply {
  id: string;
  topicId: string;
  authorName: string;
  authorRole: AuthorRole;
  body: string;
  upvotes: number;
  createdAt: string;
}

export interface ForumTopic {
  id: string;
  title: string;
  body: string;
  category: ForumCategory;
  authorName: string;
  authorRole: AuthorRole;
  upvotes: number;
  pinned?: boolean;
  createdAt: string;
  replies: ForumReply[];
}

export interface PortalState {
  videos: VideoItem[];
  news: NewsArticle[];
  comments: CommentItem[];
  forumTopics: ForumTopic[];
  bannerSlides: BannerSlide[];
  likedVideoIds: string[];
  savedVideoIds: string[];
  likedNewsIds: string[];
  likedCommentIds: string[];
  upvotedTopicIds: string[];
  upvotedReplyIds: string[];
  subscribed: boolean;
  subscriberCount: number;
}
