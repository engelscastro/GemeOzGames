import { useEffect, useState } from 'react';
import { X, ThumbsUp, Share2, Check } from 'lucide-react';
import { CommentItem, NewsArticle, UserProfile } from '../types';
import { MediaArtwork } from './MediaArtwork';
import { CommentSection } from './CommentSection';

interface NewsReaderModalProps {
  article: NewsArticle | null;
  comments: CommentItem[];
  likedNewsIds: string[];
  likedCommentIds: string[];
  currentProfile: UserProfile;
  onClose: () => void;
  onToggleLikeNews: (articleId: string) => void;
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

export function NewsReaderModal({
  article,
  comments,
  likedNewsIds,
  likedCommentIds,
  currentProfile,
  onClose,
  onToggleLikeNews,
  onAddComment,
  onToggleLikeComment,
}: NewsReaderModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const isLiked = likedNewsIds.includes(article.id);

  function handleShare() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#noticia-${article?.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 dark:bg-black/85 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
    >
      <div className="min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white dark:bg-[#0E121B] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-white/10">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {article.category} · {article.readTime}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Fechar</span>
            </button>
          </div>

          <div className="aspect-[21/9] w-full relative overflow-hidden border-b border-slate-200 dark:border-white/10">
            <MediaArtwork theme={article.artworkTheme} title={article.title} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 dark:from-[#0E121B] via-transparent to-transparent" />
          </div>

          <div className="px-6 sm:px-10 py-8 space-y-6">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="text-sky-600 dark:text-sky-400 font-medium">
                  {article.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>Por {article.author}</span>
                <span aria-hidden="true">·</span>
                <span>{article.publishedAt}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
                {article.title}
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {article.summary}
              </p>
            </header>

            <div className="flex items-center gap-3 py-4 border-y border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => onToggleLikeNews(article.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  isLiked
                    ? 'bg-sky-50 border-sky-300 text-sky-700 dark:bg-sky-500/15 dark:border-sky-400/50 dark:text-sky-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#111520] dark:border-white/10 dark:text-slate-200 dark:hover:border-white/25'
                }`}
              >
                <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                <span className="font-mono tabular-nums">{article.likes} curtidas</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#111520] dark:border-white/10 dark:text-slate-200 dark:hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap"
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

            <div className="space-y-5 max-w-[68ch] text-[15px] sm:text-base text-slate-700 dark:text-slate-200 leading-7">
              {article.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <CommentSection
              targetType="news"
              targetId={article.id}
              comments={comments}
              likedCommentIds={likedCommentIds}
              currentProfile={currentProfile}
              onAddComment={onAddComment}
              onToggleLikeComment={onToggleLikeComment}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
