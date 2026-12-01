import { useEffect, useState } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ThumbsUp,
  Bookmark,
  Share2,
  Check,
  Bell,
} from 'lucide-react';
import { CommentItem, UserProfile, VideoItem } from '../types';
import { MediaArtwork } from './MediaArtwork';
import { CommentSection } from './CommentSection';
import { formatCompactPt, formatSeconds } from '../lib/supabaseStore';
import { OFFICIAL_LOGO_URL } from '../data/seedData';

interface VideoTheaterModalProps {
  video: VideoItem | null;
  allVideos: VideoItem[];
  comments: CommentItem[];
  likedVideoIds: string[];
  savedVideoIds: string[];
  likedCommentIds: string[];
  subscribed: boolean;
  subscriberCount: number;
  currentProfile: UserProfile;
  onClose: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onToggleLikeVideo: (videoId: string) => void;
  onToggleSaveVideo: (videoId: string) => void;
  onToggleSubscribe: () => void;
  onAddComment: (payload: {
    targetType: 'video' | 'news' | 'mod';
    targetId: string;
    parentId?: string;
    body: string;
    authorName: string;
    authorRole: 'creator' | 'subscriber';
  }) => void;
  onToggleLikeComment: (commentId: string) => void;
}

export function VideoTheaterModal({
  video,
  allVideos,
  comments,
  likedVideoIds,
  savedVideoIds,
  likedCommentIds,
  subscribed,
  subscriberCount,
  currentProfile,
  onClose,
  onSelectVideo,
  onToggleLikeVideo,
  onToggleSaveVideo,
  onToggleSubscribe,
  onAddComment,
  onToggleLikeComment,
}: VideoTheaterModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(true);
    setCopied(false);
  }, [video?.id]);

  useEffect(() => {
    if (!video || video.youtubeId || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= video.durationSeconds) {
          setIsPlaying(false);
          return video.durationSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [video, isPlaying]);

  useEffect(() => {
    if (!video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const isLiked = likedVideoIds.includes(video.id);
  const isSaved = savedVideoIds.includes(video.id);
  const upNext = allVideos.filter((v) => v.id !== video.id);
  const progressPercent =
    video.durationSeconds > 0 ? Math.min(100, (currentTime / video.durationSeconds) * 100) : 0;

  const activeChapter = [...video.chapters]
    .reverse()
    .find((ch) => currentTime >= ch.seconds) ?? video.chapters[0];

  function handleShare() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#video-${video?.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-50/95 dark:bg-black/90 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      <div className="min-h-screen max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-200 dark:border-white/10">
          <div className="min-w-0">
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
              {video.series} · {video.category}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 dark:border-transparent dark:bg-[#161B29] dark:hover:bg-[#1E2538] text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Fechar player</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Primary Theater Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#0D111A] border border-slate-200 dark:border-white/10">
              {video.youtubeId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="relative w-full h-full select-none">
                  <MediaArtwork theme={video.artworkTheme} title={video.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/30" />

                  {/* Center Play / Pause surface */}
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                    className="absolute inset-0 flex flex-col items-center justify-center group cursor-pointer"
                  >
                    <span className="w-16 h-16 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white group-hover:scale-105 group-hover:bg-sky-500 group-hover:text-slate-950 transition-all duration-150">
                      {isPlaying ? (
                        <Pause className="w-7 h-7 fill-current" />
                      ) : (
                        <Play className="w-7 h-7 fill-current ml-1" />
                      )}
                    </span>
                    {activeChapter && (
                      <span className="mt-4 text-xs sm:text-sm font-medium text-slate-200 bg-black/55 px-3 py-1 rounded-md">
                        {activeChapter.time} · {activeChapter.label}
                      </span>
                    )}
                  </button>

                  {/* Bottom Player Controls */}
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-3">
                    <div
                      className="relative h-1.5 bg-white/20 rounded-full cursor-pointer group"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                        setCurrentTime(Math.round(ratio * video.durationSeconds));
                      }}
                    >
                      <div
                        className="h-full bg-sky-400 rounded-full transition-all duration-150"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 text-xs text-slate-200">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          className="hover:text-sky-400 transition-colors cursor-pointer"
                          aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
                        >
                          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsMuted((m) => !m)}
                          className="hover:text-sky-400 transition-colors cursor-pointer"
                          aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
                        >
                          {isMuted ? (
                            <VolumeX className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>
                        <span className="font-mono tabular-nums text-slate-300">
                          {formatSeconds(currentTime)} / {video.duration}
                        </span>
                      </div>

                      <span className="text-slate-300 hidden sm:inline">
                        Prévia interativa · Cole uma URL do YouTube ao publicar
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Video Title & Actions */}
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
                {video.title}
              </h1>

              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <img
                    src={OFFICIAL_LOGO_URL}
                    alt="GêmeosGames"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-white/15 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {video.author}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {formatCompactPt(subscriberCount)} inscritos
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleSubscribe}
                    className={`ml-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      subscribed
                        ? 'bg-slate-100 text-slate-800 border border-slate-300 hover:bg-slate-200 dark:bg-[#161B29] dark:text-slate-200 dark:border-white/15 dark:hover:bg-[#1E2538]'
                        : 'bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{subscribed ? 'Inscrito' : 'Inscrever-se'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleLikeVideo(video.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      isLiked
                        ? 'bg-sky-50 border-sky-300 text-sky-700 dark:bg-sky-500/15 dark:border-sky-400/50 dark:text-sky-300'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#111520] dark:border-white/10 dark:text-slate-200 dark:hover:border-white/25'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{formatCompactPt(video.likes)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSaveVideo(video.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      isSaved
                        ? 'bg-fuchsia-50 border-fuchsia-300 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:border-fuchsia-400/50 dark:text-fuchsia-300'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#111520] dark:border-white/10 dark:text-slate-200 dark:hover:border-white/25'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                    <span>{isSaved ? 'Na Minha Lista' : 'Salvar na Lista'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#111520] dark:border-white/10 dark:text-slate-200 dark:hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                        <span>Link copiado</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" aria-hidden="true" />
                        <span>Compartilhar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Description & Chapters */}
              <div className="bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">
                    {formatCompactPt(video.views)} visualizações
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{video.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{video.category}</span>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {video.description}
                </p>

                {!video.youtubeId && video.chapters.length > 0 && (
                  <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                      Capítulos do vídeo
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {video.chapters.map((chapter) => (
                        <button
                          key={chapter.time}
                          type="button"
                          onClick={() => {
                            setCurrentTime(chapter.seconds);
                            setIsPlaying(true);
                          }}
                          className="flex items-center gap-2.5 text-left px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200/80 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                        >
                          <span className="font-mono text-xs text-sky-600 dark:text-sky-400 tabular-nums shrink-0">
                            {chapter.time}
                          </span>
                          <span className="text-xs text-slate-700 dark:text-slate-300 truncate">
                            {chapter.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Integrated Comment System */}
            <CommentSection
              targetType="video"
              targetId={video.id}
              comments={comments}
              likedCommentIds={likedCommentIds}
              currentProfile={currentProfile}
              onAddComment={onAddComment}
              onToggleLikeComment={onToggleLikeComment}
            />
          </div>

          {/* Right Sidebar: Up Next (YouTube Queue) */}
          <aside className="lg:col-span-4 space-y-4">
            <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Próximos vídeos
            </h2>
            <div className="space-y-3">
              {upNext.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectVideo(item)}
                  className="w-full flex items-start gap-3 text-left p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/[0.04] transition-colors group cursor-pointer"
                >
                  <div className="relative w-36 aspect-video rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 shrink-0">
                    <MediaArtwork theme={item.artworkTheme} title={item.title} />
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[11px] font-mono tabular-nums text-white">
                      {item.duration}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 truncate">
                      {item.series}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                      {formatCompactPt(item.views)} views · {item.publishedAt}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
