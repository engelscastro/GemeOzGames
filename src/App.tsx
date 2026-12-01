import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Search,
  LayoutGrid,
  Rows3,
  Menu,
  X,
  ArrowRight,
  MessageSquare,
  Sun,
  Moon,
} from 'lucide-react';
import {
  BannerSlide,
  ForumCategory,
  NewsArticle,
  NewsCategory,
  PortalState,
  UserProfile,
  VideoCategory,
  VideoItem,
} from './types';
import { OFFICIAL_LOGO_URL, PRESET_PROFILES } from './data/seedData';
import {
  formatCompactPt,
  hydrateFromSupabase,
  loadLocalState,
  saveLocalState,
  syncCommentLikesToSupabase,
  syncDeleteBannerSlideFromSupabase,
  syncNewBannerSlideToSupabase,
  syncNewCommentToSupabase,
  syncNewNewsToSupabase,
  syncNewReplyToSupabase,
  syncNewTopicToSupabase,
  syncNewVideoToSupabase,
  syncNewsLikesToSupabase,
  syncReplyUpvotesToSupabase,
  syncTopicUpvotesToSupabase,
  syncVideoStatsToSupabase,
} from './lib/supabaseStore';
import { MediaArtwork } from './components/MediaArtwork';
import { MinecraftModBanner } from './components/MinecraftModBanner';
import { VideoTheaterModal } from './components/VideoTheaterModal';
import { NewsReaderModal } from './components/NewsReaderModal';
import { ForumSection } from './components/ForumSection';
import { PublishModal } from './components/PublishModal';

const VIDEO_FILTERS: Array<'Todos' | 'Minha Lista' | VideoCategory> = [
  'Todos',
  'Desafios 1v1',
  'Séries Co-op',
  'Terror',
  'Setup & Bastidores',
  'Lives & Cortes',
  'Minha Lista',
];

const NEWS_FILTERS: Array<'Todas' | NewsCategory> = [
  'Todas',
  'Campeonatos',
  'Lançamentos',
  'Bastidores',
  'Agenda',
];

interface VideoShelfProps {
  title: string;
  subtitle: string;
  videos: VideoItem[];
  savedVideoIds: string[];
  commentCounts: Map<string, number>;
  onSelectVideo: (video: VideoItem) => void;
  onToggleSave: (videoId: string) => void;
}

function VideoShelf({
  title,
  subtitle,
  videos,
  savedVideoIds,
  commentCounts,
  onSelectVideo,
  onToggleSave,
}: VideoShelfProps) {
  const railRef = useRef<HTMLDivElement>(null);

  if (videos.length === 0) return null;

  function scrollRail(direction: 'left' | 'right') {
    if (!railRef.current) return;
    const distance = railRef.current.clientWidth * 0.78;
    railRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollRail('left')}
            aria-label={`Rolar ${title} para a esquerda`}
            className="w-9 h-9 rounded-lg bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25 text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail('right')}
            aria-label={`Rolar ${title} para a direita`}
            className="w-9 h-9 rounded-lg bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25 text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory shelf-scroll"
      >
        {videos.map((video) => {
          const isSaved = savedVideoIds.includes(video.id);
          const count = commentCounts.get(video.id) ?? 0;

          return (
            <article
              key={video.id}
              className="group w-[300px] sm:w-[340px] shrink-0 snap-start bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden hover:border-slate-300 dark:hover:border-white/25 transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="relative aspect-video overflow-hidden">
                <button
                  type="button"
                  onClick={() => onSelectVideo(video)}
                  className="block w-full h-full text-left cursor-pointer"
                  aria-label={`Assistir ${video.title}`}
                >
                  <MediaArtwork
                    theme={video.artworkTheme}
                    title={video.title}
                    className="group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <span className="w-12 h-12 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </div>
                </button>

                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 text-xs font-mono tabular-nums text-white pointer-events-none">
                  {video.duration}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleSave(video.id)}
                  aria-label={isSaved ? 'Remover da Minha Lista' : 'Salvar na Minha Lista'}
                  className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-fuchsia-500 text-white'
                      : 'bg-black/65 text-slate-200 hover:bg-black/90'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-2">
                <p className="text-xs text-sky-600 dark:text-sky-400 font-medium truncate">
                  {video.series}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectVideo(video)}
                  className="text-left block w-full cursor-pointer"
                >
                  <h4 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-2 leading-snug">
                    {video.title}
                  </h4>
                </button>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span className="font-mono tabular-nums">
                    {formatCompactPt(video.views)} views
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{video.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{count} comentários</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<PortalState>(() => loadLocalState());
  const [currentProfile, setCurrentProfile] = useState<UserProfile>(PRESET_PROFILES[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = window.localStorage.getItem('gemeosgames_theme_v1');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('gemeosgames_theme_v1', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  // Video section filters
  const [videoFilter, setVideoFilter] = useState<'Todos' | 'Minha Lista' | VideoCategory>('Todos');
  const [videoViewMode, setVideoViewMode] = useState<'catalog' | 'grid'>('catalog');
  const [videoSearch, setVideoSearch] = useState('');

  // News section filter
  const [newsFilter, setNewsFilter] = useState<'Todas' | NewsCategory>('Todas');

  // Active modals
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [activeNewsId, setActiveNewsId] = useState<string | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishInitialTab, setPublishInitialTab] = useState<'video' | 'news' | 'banner'>('video');

  // Hydrate optional Supabase data on mount
  useEffect(() => {
    let mounted = true;
    hydrateFromSupabase(loadLocalState()).then((hydrated) => {
      if (mounted) {
        setState(hydrated);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist local state cleanly on updates
  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  const featuredVideo = useMemo(
    () => state.videos.find((v) => v.featured) ?? state.videos[0],
    [state.videos]
  );

  const activeVideo = useMemo(
    () => state.videos.find((v) => v.id === activeVideoId) ?? null,
    [state.videos, activeVideoId]
  );

  const activeNews = useMemo(
    () => state.news.find((n) => n.id === activeNewsId) ?? null,
    [state.news, activeNewsId]
  );

  const videoCommentCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of state.comments) {
      if (c.targetType === 'video') {
        map.set(c.targetId, (map.get(c.targetId) ?? 0) + 1);
      }
    }
    return map;
  }, [state.comments]);

  const newsCommentCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of state.comments) {
      if (c.targetType === 'news') {
        map.set(c.targetId, (map.get(c.targetId) ?? 0) + 1);
      }
    }
    return map;
  }, [state.comments]);

  const filteredVideos = useMemo(() => {
    const q = videoSearch.trim().toLowerCase();
    return state.videos.filter((video) => {
      const catMatch =
        videoFilter === 'Todos'
          ? true
          : videoFilter === 'Minha Lista'
            ? state.savedVideoIds.includes(video.id)
            : video.category === videoFilter;
      const queryMatch =
        !q ||
        video.title.toLowerCase().includes(q) ||
        video.series.toLowerCase().includes(q) ||
        video.description.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [state.videos, state.savedVideoIds, videoFilter, videoSearch]);

  const filteredNews = useMemo(() => {
    if (newsFilter === 'Todas') return state.news;
    return state.news.filter((item) => item.category === newsFilter);
  }, [state.news, newsFilter]);

  const totalForumPosts = useMemo(
    () => state.forumTopics.reduce((sum, topic) => sum + 1 + topic.replies.length, 0),
    [state.forumTopics]
  );

  // Handlers
  function handleOpenVideo(video: VideoItem) {
    setActiveVideoId(video.id);
    const nextViews = video.views + 1;
    setState((prev) => ({
      ...prev,
      videos: prev.videos.map((v) => (v.id === video.id ? { ...v, views: v.views + 1 } : v)),
    }));
    void syncVideoStatsToSupabase(video.id, { views: nextViews });
  }

  function handleToggleLikeVideo(videoId: string) {
    const already = state.likedVideoIds.includes(videoId);
    const currentVideo = state.videos.find((v) => v.id === videoId);
    const nextLikes = currentVideo ? Math.max(0, currentVideo.likes + (already ? -1 : 1)) : null;

    setState((prev) => {
      const prevAlready = prev.likedVideoIds.includes(videoId);
      return {
        ...prev,
        likedVideoIds: prevAlready
          ? prev.likedVideoIds.filter((id) => id !== videoId)
          : [...prev.likedVideoIds, videoId],
        videos: prev.videos.map((v) =>
          v.id === videoId ? { ...v, likes: Math.max(0, v.likes + (prevAlready ? -1 : 1)) } : v
        ),
      };
    });
    if (nextLikes !== null) {
      void syncVideoStatsToSupabase(videoId, { likes: nextLikes });
    }
  }

  function handleToggleSaveVideo(videoId: string) {
    setState((prev) => {
      const already = prev.savedVideoIds.includes(videoId);
      return {
        ...prev,
        savedVideoIds: already
          ? prev.savedVideoIds.filter((id) => id !== videoId)
          : [...prev.savedVideoIds, videoId],
      };
    });
  }

  function handleToggleSubscribe() {
    setState((prev) => ({
      ...prev,
      subscribed: !prev.subscribed,
      subscriberCount: prev.subscriberCount + (prev.subscribed ? -1 : 1),
    }));
  }

  function handleToggleLikeNews(articleId: string) {
    const already = state.likedNewsIds.includes(articleId);
    const currentNews = state.news.find((n) => n.id === articleId);
    const nextLikes = currentNews ? Math.max(0, currentNews.likes + (already ? -1 : 1)) : null;

    setState((prev) => {
      const prevAlready = prev.likedNewsIds.includes(articleId);
      return {
        ...prev,
        likedNewsIds: prevAlready
          ? prev.likedNewsIds.filter((id) => id !== articleId)
          : [...prev.likedNewsIds, articleId],
        news: prev.news.map((n) =>
          n.id === articleId ? { ...n, likes: Math.max(0, n.likes + (prevAlready ? -1 : 1)) } : n
        ),
      };
    });
    if (nextLikes !== null) {
      void syncNewsLikesToSupabase(articleId, nextLikes);
    }
  }

  function handleAddComment(payload: {
    targetType: 'video' | 'news' | 'mod';
    targetId: string;
    parentId?: string;
    body: string;
    authorName: string;
    authorRole: 'creator' | 'subscriber';
  }) {
    const newComment = {
      id: `com-${Date.now()}`,
      targetType: payload.targetType,
      targetId: payload.targetId,
      parentId: payload.parentId,
      authorName: payload.authorName,
      authorRole: payload.authorRole,
      body: payload.body,
      likes: 0,
      createdAt: 'Agora mesmo',
    };

    setState((prev) => ({
      ...prev,
      comments: [newComment, ...prev.comments],
    }));
    void syncNewCommentToSupabase(newComment);
  }

  function handleToggleLikeComment(commentId: string) {
    const already = state.likedCommentIds.includes(commentId);
    const currentComment = state.comments.find((c) => c.id === commentId);
    const nextLikes = currentComment ? Math.max(0, currentComment.likes + (already ? -1 : 1)) : null;

    setState((prev) => {
      const prevAlready = prev.likedCommentIds.includes(commentId);
      return {
        ...prev,
        likedCommentIds: prevAlready
          ? prev.likedCommentIds.filter((id) => id !== commentId)
          : [...prev.likedCommentIds, commentId],
        comments: prev.comments.map((c) =>
          c.id === commentId ? { ...c, likes: Math.max(0, c.likes + (prevAlready ? -1 : 1)) } : c
        ),
      };
    });
    if (nextLikes !== null) {
      void syncCommentLikesToSupabase(commentId, nextLikes);
    }
  }

  function handleCreateTopic(payload: {
    title: string;
    body: string;
    category: ForumCategory;
    authorName: string;
    authorRole: 'creator' | 'subscriber';
  }) {
    const newTopic = {
      id: `topic-${Date.now()}`,
      title: payload.title,
      body: payload.body,
      category: payload.category,
      authorName: payload.authorName,
      authorRole: payload.authorRole,
      upvotes: 1,
      createdAt: 'Agora mesmo',
      replies: [],
    };
    setState((prev) => ({
      ...prev,
      forumTopics: [newTopic, ...prev.forumTopics],
      upvotedTopicIds: [...prev.upvotedTopicIds, newTopic.id],
    }));
    void syncNewTopicToSupabase(newTopic);
  }

  function handleAddReply(payload: {
    topicId: string;
    body: string;
    authorName: string;
    authorRole: 'creator' | 'subscriber';
  }) {
    const newReply = {
      id: `rep-${Date.now()}`,
      topicId: payload.topicId,
      authorName: payload.authorName,
      authorRole: payload.authorRole,
      body: payload.body,
      upvotes: 0,
      createdAt: 'Agora mesmo',
    };
    setState((prev) => ({
      ...prev,
      forumTopics: prev.forumTopics.map((topic) =>
        topic.id === payload.topicId
          ? { ...topic, replies: [...topic.replies, newReply] }
          : topic
      ),
    }));
    void syncNewReplyToSupabase(newReply);
  }

  function handleToggleUpvoteTopic(topicId: string) {
    const already = state.upvotedTopicIds.includes(topicId);
    const currentTopic = state.forumTopics.find((t) => t.id === topicId);
    const nextUpvotes = currentTopic
      ? Math.max(0, currentTopic.upvotes + (already ? -1 : 1))
      : null;

    setState((prev) => {
      const prevAlready = prev.upvotedTopicIds.includes(topicId);
      return {
        ...prev,
        upvotedTopicIds: prevAlready
          ? prev.upvotedTopicIds.filter((id) => id !== topicId)
          : [...prev.upvotedTopicIds, topicId],
        forumTopics: prev.forumTopics.map((topic) =>
          topic.id === topicId
            ? { ...topic, upvotes: Math.max(0, topic.upvotes + (prevAlready ? -1 : 1)) }
            : topic
        ),
      };
    });
    if (nextUpvotes !== null) {
      void syncTopicUpvotesToSupabase(topicId, nextUpvotes);
    }
  }

  function handleToggleUpvoteReply(topicId: string, replyId: string) {
    const already = state.upvotedReplyIds.includes(replyId);
    const currentReply = state.forumTopics
      .find((t) => t.id === topicId)
      ?.replies.find((r) => r.id === replyId);
    const nextUpvotes = currentReply
      ? Math.max(0, currentReply.upvotes + (already ? -1 : 1))
      : null;

    setState((prev) => {
      const prevAlready = prev.upvotedReplyIds.includes(replyId);
      return {
        ...prev,
        upvotedReplyIds: prevAlready
          ? prev.upvotedReplyIds.filter((id) => id !== replyId)
          : [...prev.upvotedReplyIds, replyId],
        forumTopics: prev.forumTopics.map((topic) =>
          topic.id === topicId
            ? {
                ...topic,
                replies: topic.replies.map((reply) =>
                  reply.id === replyId
                    ? { ...reply, upvotes: Math.max(0, reply.upvotes + (prevAlready ? -1 : 1)) }
                    : reply
                ),
              }
            : topic
        ),
      };
    });
    if (nextUpvotes !== null) {
      void syncReplyUpvotesToSupabase(replyId, nextUpvotes);
    }
  }

  function handlePublishVideo(video: VideoItem) {
    setState((prev) => ({
      ...prev,
      videos: [
        video,
        ...prev.videos.map((v) => (video.featured ? { ...v, featured: false } : v)),
      ],
    }));
    void syncNewVideoToSupabase(video);
  }

  function handlePublishNews(article: NewsArticle) {
    setState((prev) => ({
      ...prev,
      news: [article, ...prev.news],
    }));
    void syncNewNewsToSupabase(article);
  }

  function handleAddBannerSlide(slide: BannerSlide) {
    setState((prev) => ({
      ...prev,
      bannerSlides: [slide, ...prev.bannerSlides],
    }));
    void syncNewBannerSlideToSupabase(slide);
  }

  function handleDeleteBannerSlide(slideId: string) {
    if (state.bannerSlides.length <= 1) return;
    setState((prev) => {
      if (prev.bannerSlides.length <= 1) return prev;
      return {
        ...prev,
        bannerSlides: prev.bannerSlides.filter((s) => s.id !== slideId),
      };
    });
    void syncDeleteBannerSlideFromSupabase(slideId);
  }

  const showShelves =
    videoViewMode === 'catalog' && videoFilter === 'Todos' && videoSearch.trim() === '';

  return (
    <div
      id="inicio"
      className="min-h-screen bg-slate-50 dark:bg-[#090B10] text-slate-900 dark:text-slate-100 transition-colors duration-200"
    >
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#090B10]/90 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#inicio"
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            GêmeosGames
          </a>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#inicio"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Início
            </a>
            <a
              href="#mod-minecraft"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Mod Minecraft
            </a>
            <a
              href="#videos"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Vídeos
            </a>
            <a
              href="#noticias"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Notícias
            </a>
            <a
              href="#forum"
              className="hover:text-slate-950 dark:hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Fórum
            </a>
          </nav>

          {/* Zone 3: Theme Toggle + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-[#111520] dark:hover:bg-[#181E2E] dark:text-slate-200 dark:border-white/10 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-sky-600" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setPublishInitialTab('video');
                setPublishOpen(true);
              }}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Publicar
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D111A] px-6 py-4 flex flex-col gap-3 text-sm font-medium text-slate-800 dark:text-slate-200">
            <a href="#inicio" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Início
            </a>
            <a href="#mod-minecraft" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Mod Minecraft
            </a>
            <a href="#videos" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Vídeos
            </a>
            <a href="#noticias" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Notícias
            </a>
            <a href="#forum" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Fórum
            </a>
          </nav>
        )}
      </header>

      <main>
        {/* Modern Landing Hero Section */}
        <section className="relative overflow-hidden py-14 lg:py-22">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Brand Narrative & Single Dominant CTA */}
              <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
                <p className="text-xs sm:text-sm font-medium text-sky-600 dark:text-sky-400">
                  Portal oficial da dupla · Vídeos, bastidores e comunidade
                </p>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08] [text-wrap:balance]">
                  Dois irmãos, um controle em dobro e a comunidade no centro do jogo.
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Maratone nossas séries e desafios 1v1 no catálogo oficial, acompanhe notícias de
                  lançamentos e campeonatos e debata direto com a gente nos comentários e no fórum
                  dos inscritos.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => featuredVideo && handleOpenVideo(featuredVideo)}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-bold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>Assistir destaque</span>
                  </button>

                  <a
                    href="#forum"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 dark:bg-[#111520] dark:hover:bg-[#171D2C] dark:border-white/10 dark:text-slate-200 font-semibold text-sm sm:text-base transition-colors whitespace-nowrap"
                  >
                    <span>Explorar fórum</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Right Column: Official GêmeosGames Artwork Showcase + Featured Premiere Trigger */}
              <div className="lg:col-span-5 flex">
                <div className="relative w-full min-h-[340px] lg:h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-[#111520] group">
                  <img
                    src={OFFICIAL_LOGO_URL}
                    alt="Ilustração oficial dos irmãos GêmeosGames"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/35 to-transparent" />

                  {featuredVideo && (
                    <div className="absolute inset-x-0 bottom-0 p-6 space-y-3">
                      <p className="text-xs font-medium text-sky-400">
                        Estreia em destaque · {featuredVideo.duration}
                      </p>
                      <h2 className="text-lg sm:text-xl font-bold text-white leading-snug line-clamp-2">
                        {featuredVideo.title}
                      </h2>
                      <div className="flex items-center justify-between gap-4 pt-1">
                        <span className="text-xs text-slate-300 font-mono tabular-nums">
                          {formatCompactPt(featuredVideo.views)} visualizações ·{' '}
                          {featuredVideo.publishedAt}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenVideo(featuredVideo)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-sky-400 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span>Reproduzir</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-Width Proof Strip Below Hero Split */}
            <div className="mt-12 pt-8 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  {formatCompactPt(state.subscriberCount)}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Inscritos no canal
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  {state.videos.length + 312}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Vídeos e séries publicados
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  {totalForumPosts + 12400}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Mensagens no fórum oficial
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  Ter · Qui · Sáb
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Novos episódios às 18h
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Rotating Banner: Minecraft Mod Showcase */}
        <MinecraftModBanner
          slides={state.bannerSlides}
          comments={state.comments}
          likedCommentIds={state.likedCommentIds}
          currentProfile={currentProfile}
          onAddComment={handleAddComment}
          onToggleLikeComment={handleToggleLikeComment}
          onOpenManageBanner={() => {
            setPublishInitialTab('banner');
            setPublishOpen(true);
          }}
        />

        {/* Video Section: Hybrid Netflix Shelves + YouTube Grid */}
        <section
          id="videos"
          className="py-20 lg:py-24 border-t border-slate-200 dark:border-white/10"
        >
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                  Catálogo de séries e episódios
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
                  Vídeos do GêmeosGames
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                  Navegue pelas maratonas em prateleiras estilo streaming ou alterne para a grade
                  completa com busca e comentários em cada vídeo.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPublishInitialTab('video');
                  setPublishOpen(true);
                }}
                className="text-sm font-semibold text-sky-600 hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
              >
                + Publicar novo vídeo
              </button>
            </div>

            {/* Video Filter & View Switch Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shelf-scroll">
                {VIDEO_FILTERS.map((filter) => {
                  const active = videoFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setVideoFilter(filter)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold'
                          : 'bg-white text-slate-700 hover:text-slate-950 border border-slate-200 dark:bg-[#111520] dark:text-slate-300 dark:hover:text-white dark:border-white/10'
                      }`}
                    >
                      {filter}
                      {filter === 'Minha Lista' && state.savedVideoIds.length > 0
                        ? ` (${state.savedVideoIds.length})`
                        : ''}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="relative flex-1 sm:flex-initial">
                  <Search
                    className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={videoSearch}
                    onChange={(e) => setVideoSearch(e.target.value)}
                    placeholder="Buscar vídeos..."
                    className="w-full sm:w-56 bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div
                  role="group"
                  aria-label="Modo de visualização dos vídeos"
                  className="inline-flex items-center p-1 bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setVideoViewMode('catalog')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      videoViewMode === 'catalog'
                        ? 'bg-slate-900 text-white dark:bg-white/10 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <Rows3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Catálogo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoViewMode('grid')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      videoViewMode === 'grid'
                        ? 'bg-slate-900 text-white dark:bg-white/10 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Grade</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Netflix-Style Horizontal Shelves OR YouTube-Style Responsive Grid */}
            {showShelves ? (
              <div className="space-y-12">
                <VideoShelf
                  title="Em Alta no Canal"
                  subtitle="Os episódios mais assistidos e comentados pela comunidade nesta semana"
                  videos={state.videos.slice(0, 5)}
                  savedVideoIds={state.savedVideoIds}
                  commentCounts={videoCommentCounts}
                  onSelectVideo={handleOpenVideo}
                  onToggleSave={handleToggleSaveVideo}
                />

                <VideoShelf
                  title="Desafios 1v1 e Maratonas Co-op"
                  subtitle="Duelos diretos entre Lucas e Matheus, speedruns e campanhas cooperativas"
                  videos={state.videos.filter(
                    (v) => v.category === 'Desafios 1v1' || v.category === 'Séries Co-op'
                  )}
                  savedVideoIds={state.savedVideoIds}
                  commentCounts={videoCommentCounts}
                  onSelectVideo={handleOpenVideo}
                  onToggleSave={handleToggleSaveVideo}
                />

                <VideoShelf
                  title="Terror, Bastidores e Cortes de Live"
                  subtitle="Sustos em tela dividida, tour de equipamentos e melhores momentos da Copa"
                  videos={state.videos.filter(
                    (v) =>
                      v.category === 'Terror' ||
                      v.category === 'Setup & Bastidores' ||
                      v.category === 'Lives & Cortes'
                  )}
                  savedVideoIds={state.savedVideoIds}
                  commentCounts={videoCommentCounts}
                  onSelectVideo={handleOpenVideo}
                  onToggleSave={handleToggleSaveVideo}
                />
              </div>
            ) : filteredVideos.length === 0 ? (
              <div className="bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-2xl p-12 text-center space-y-2">
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  Nenhum vídeo encontrado
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {videoFilter === 'Minha Lista'
                    ? 'Clique no ícone de marcador em qualquer vídeo para salvá-lo na sua lista.'
                    : 'Tente alterar a categoria ou o termo de busca.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVideos.map((video) => {
                  const isSaved = state.savedVideoIds.includes(video.id);
                  const count = videoCommentCounts.get(video.id) ?? 0;

                  return (
                    <article
                      key={video.id}
                      className="group bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden hover:border-slate-300 dark:hover:border-white/25 transition-all duration-200 hover:-translate-y-0.5 flex flex-col"
                    >
                      <div className="relative aspect-video overflow-hidden">
                        <button
                          type="button"
                          onClick={() => handleOpenVideo(video)}
                          className="block w-full h-full text-left cursor-pointer"
                          aria-label={`Assistir ${video.title}`}
                        >
                          <MediaArtwork
                            theme={video.artworkTheme}
                            title={video.title}
                            className="group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                            <span className="w-12 h-12 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </span>
                          </div>
                        </button>
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 text-xs font-mono tabular-nums text-white pointer-events-none">
                          {video.duration}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleSaveVideo(video.id)}
                          aria-label={isSaved ? 'Remover da Minha Lista' : 'Salvar na Minha Lista'}
                          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-fuchsia-500 text-white'
                              : 'bg-black/65 text-slate-200 hover:bg-black/90'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-2">
                          <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                            {video.category} · {video.series}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleOpenVideo(video)}
                            className="text-left block w-full cursor-pointer"
                          >
                            <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-2 leading-snug">
                              {video.title}
                            </h3>
                          </button>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {video.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-white/5">
                          <span className="font-mono tabular-nums">
                            {formatCompactPt(video.views)} views
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{video.publishedAt}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{count} comentários</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* News & Editorial Section (Asymmetric Bento Grid) */}
        <section
          id="noticias"
          className="py-20 lg:py-24 border-t border-slate-200 dark:border-white/10"
        >
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-fuchsia-600 dark:text-fuchsia-400">
                  Redação GêmeosGames
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
                  Notícias, campeonatos e bastidores
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                  Fique por dentro da agenda de lives, regulamentos da Copa dos inscritos e análises
                  dos principais lançamentos.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {NEWS_FILTERS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewsFilter(cat)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        newsFilter === cat
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold'
                          : 'bg-white text-slate-700 hover:text-slate-950 border border-slate-200 dark:bg-[#111520] dark:text-slate-300 dark:hover:text-white dark:border-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPublishInitialTab('news');
                    setPublishOpen(true);
                  }}
                  className="text-xs font-semibold text-fuchsia-600 hover:text-fuchsia-500 dark:text-fuchsia-400 dark:hover:text-fuchsia-300 transition-colors cursor-pointer whitespace-nowrap px-2"
                >
                  + Publicar notícia
                </button>
              </div>
            </div>

            {/* Asymmetric Editorial Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {filteredNews.map((article, index) => {
                const isLead = index === 0 && filteredNews.length > 1;
                const count = newsCommentCounts.get(article.id) ?? 0;

                return (
                  <article
                    key={article.id}
                    className={`group bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-white/25 transition-colors flex flex-col ${
                      isLead ? 'lg:col-span-7' : 'lg:col-span-5'
                    } ${index >= 2 ? 'lg:col-span-6' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveNewsId(article.id)}
                      className="block relative aspect-[16/9] w-full overflow-hidden text-left cursor-pointer"
                    >
                      <MediaArtwork
                        theme={article.artworkTheme}
                        title={article.title}
                        className="group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 dark:from-[#111520] via-transparent to-transparent" />
                    </button>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="text-fuchsia-600 dark:text-fuchsia-400 font-medium">
                            {article.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{article.publishedAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>{article.readTime}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveNewsId(article.id)}
                          className="text-left block w-full cursor-pointer"
                        >
                          <h3
                            className={`font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors leading-snug ${
                              isLead ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                            }`}
                          >
                            {article.title}
                          </h3>
                        </button>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                          {article.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-3">
                          <span>Por {article.author}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                            {count}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveNewsId(article.id)}
                          className="font-semibold text-slate-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Ler matéria
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Dedicated Subscriber Forum */}
        <ForumSection
          topics={state.forumTopics}
          upvotedTopicIds={state.upvotedTopicIds}
          upvotedReplyIds={state.upvotedReplyIds}
          currentProfile={currentProfile}
          onCreateTopic={handleCreateTopic}
          onAddReply={handleAddReply}
          onToggleUpvoteTopic={handleToggleUpvoteTopic}
          onToggleUpvoteReply={handleToggleUpvoteReply}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#07090D] py-12">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              GêmeosGames
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Vídeos novos terça, quinta e sábado às 18h · Feito pelos irmãos Lucas e Matheus para a
              comunidade.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-400">
            <a href="#inicio" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Início
            </a>
            <a href="#mod-minecraft" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Mod Minecraft
            </a>
            <a href="#videos" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Vídeos
            </a>
            <a href="#noticias" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Notícias
            </a>
            <a href="#forum" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Fórum
            </a>
            <span className="text-slate-400 dark:text-slate-600">© 2026 GêmeosGames</span>
          </div>
        </div>
      </footer>

      {/* Video Theater Modal (YouTube + Netflix Watch Experience + Comments) */}
      <VideoTheaterModal
        video={activeVideo}
        allVideos={state.videos}
        comments={state.comments}
        likedVideoIds={state.likedVideoIds}
        savedVideoIds={state.savedVideoIds}
        likedCommentIds={state.likedCommentIds}
        subscribed={state.subscribed}
        subscriberCount={state.subscriberCount}
        currentProfile={currentProfile}
        onClose={() => setActiveVideoId(null)}
        onSelectVideo={handleOpenVideo}
        onToggleLikeVideo={handleToggleLikeVideo}
        onToggleSaveVideo={handleToggleSaveVideo}
        onToggleSubscribe={handleToggleSubscribe}
        onAddComment={handleAddComment}
        onToggleLikeComment={handleToggleLikeComment}
      />

      {/* News Reader Modal (+ Integrated Comments) */}
      <NewsReaderModal
        article={activeNews}
        comments={state.comments}
        likedNewsIds={state.likedNewsIds}
        likedCommentIds={state.likedCommentIds}
        currentProfile={currentProfile}
        onClose={() => setActiveNewsId(null)}
        onToggleLikeNews={handleToggleLikeNews}
        onAddComment={handleAddComment}
        onToggleLikeComment={handleToggleLikeComment}
      />

      {/* Studio Publish & Profile Switch Modal */}
      <PublishModal
        isOpen={publishOpen}
        initialTab={publishInitialTab}
        currentProfile={currentProfile}
        bannerSlides={state.bannerSlides}
        onSelectProfile={setCurrentProfile}
        onClose={() => setPublishOpen(false)}
        onPublishVideo={handlePublishVideo}
        onPublishNews={handlePublishNews}
        onAddBannerSlide={handleAddBannerSlide}
        onDeleteBannerSlide={handleDeleteBannerSlide}
      />
    </div>
  );
}
