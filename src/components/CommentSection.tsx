import { useState, FormEvent } from 'react';
import { ThumbsUp, CornerDownRight, Send } from 'lucide-react';
import { CommentItem, UserProfile } from '../types';

interface CommentSectionProps {
  targetType: 'video' | 'news' | 'mod';
  targetId: string;
  comments: CommentItem[];
  likedCommentIds: string[];
  currentProfile: UserProfile;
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

export function CommentSection({
  targetType,
  targetId,
  comments,
  likedCommentIds,
  currentProfile,
  onAddComment,
  onToggleLikeComment,
}: CommentSectionProps) {
  const [body, setBody] = useState('');
  const [customAuthor, setCustomAuthor] = useState(currentProfile.name);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [error, setError] = useState('');

  const scopedComments = comments.filter(
    (c) => c.targetType === targetType && c.targetId === targetId
  );
  const rootComments = scopedComments.filter((c) => !c.parentId);
  const repliesByParent = new Map<string, CommentItem[]>();
  for (const comment of scopedComments) {
    if (comment.parentId) {
      const existing = repliesByParent.get(comment.parentId) ?? [];
      existing.push(comment);
      repliesByParent.set(comment.parentId, existing);
    }
  }

  const resolvedAuthor =
    currentProfile.role === 'creator'
      ? currentProfile.name
      : customAuthor.trim() || currentProfile.name;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (trimmed.length < 2) {
      setError('Escreva pelo menos 2 caracteres para publicar seu comentário.');
      return;
    }
    if (trimmed.length > 600) {
      setError('O comentário pode ter no máximo 600 caracteres.');
      return;
    }
    setError('');
    onAddComment({
      targetType,
      targetId,
      body: trimmed,
      authorName: resolvedAuthor.slice(0, 40),
      authorRole: currentProfile.role,
    });
    setBody('');
  }

  function handleReplySubmit(e: FormEvent, parentId: string) {
    e.preventDefault();
    const trimmed = replyBody.trim();
    if (trimmed.length < 2) return;
    onAddComment({
      targetType,
      targetId,
      parentId,
      body: trimmed.slice(0, 600),
      authorName: resolvedAuthor.slice(0, 40),
      authorRole: currentProfile.role,
    });
    setReplyBody('');
    setReplyingToId(null);
  }

  return (
    <section
      aria-label="Comentários"
      className="pt-8 border-t border-slate-200 dark:border-white/10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
        <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Comentários{' '}
          <span className="font-mono text-sm font-normal text-slate-500 dark:text-slate-400 tabular-nums ml-1.5">
            ({scopedComments.length})
          </span>
        </h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Publicando como{' '}
          <strong className="font-semibold text-slate-800 dark:text-slate-200">
            {resolvedAuthor}
          </strong>
          {currentProfile.role === 'creator' ? ' · Criador' : ' · Inscrito'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mb-8 space-y-3">
        {currentProfile.role === 'subscriber' && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label
              htmlFor={`author-${targetId}`}
              className="text-xs text-slate-600 dark:text-slate-400 shrink-0"
            >
              Seu apelido:
            </label>
            <input
              id={`author-${targetId}`}
              type="text"
              maxLength={40}
              value={customAuthor}
              onChange={(e) => setCustomAuthor(e.target.value)}
              placeholder="Seu nickname na comunidade"
              className="w-full sm:max-w-xs bg-white dark:bg-[#111520] border border-slate-300 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
          </div>
        )}

        <div className="relative">
          <textarea
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              if (error) setError('');
            }}
            rows={3}
            maxLength={600}
            placeholder="Deixe sua opinião, marque um minuto do vídeo ou sugira o próximo desafio..."
            className="w-full bg-white dark:bg-[#111520] border border-slate-300 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 transition-colors resize-none"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            {error ? (
              <span className="text-rose-600 dark:text-rose-400">{error}</span>
            ) : (
              <span className="font-mono tabular-nums">{body.length}/600</span>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Comentar</span>
          </button>
        </div>
      </form>

      {rootComments.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-6 border-t border-slate-200/80 dark:border-white/5">
          Nenhum comentário ainda. Seja o primeiro a iniciar a conversa com a dupla.
        </p>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-white/10">
          {rootComments.map((comment) => {
            const isLiked = likedCommentIds.includes(comment.id);
            const replies = repliesByParent.get(comment.id) ?? [];

            return (
              <article key={comment.id} className="py-5 first:pt-2">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      comment.authorRole === 'creator'
                        ? 'bg-sky-100 text-sky-700 border border-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/30'
                        : 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-white/5 dark:text-slate-300 dark:border-white/10'
                    }`}
                  >
                    {comment.authorName.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {comment.authorName}
                      </span>
                      {comment.authorRole === 'creator' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-sky-600 dark:text-sky-400 font-medium">Criador</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{comment.createdAt}</span>
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                      {comment.body}
                    </p>

                    <div className="flex items-center gap-5 mt-3">
                      <button
                        type="button"
                        onClick={() => onToggleLikeComment(comment.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isLiked
                            ? 'text-sky-600 dark:text-sky-400'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="font-mono tabular-nums">{comment.likes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setReplyingToId(replyingToId === comment.id ? null : comment.id)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <CornerDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Responder</span>
                      </button>
                    </div>

                    {replyingToId === comment.id && (
                      <form
                        onSubmit={(e) => handleReplySubmit(e, comment.id)}
                        className="mt-4 flex flex-col sm:flex-row gap-2"
                      >
                        <input
                          type="text"
                          value={replyBody}
                          onChange={(e) => setReplyBody(e.target.value)}
                          maxLength={600}
                          placeholder={`Responder para ${comment.authorName}...`}
                          className="flex-1 bg-white dark:bg-[#111520] border border-slate-300 dark:border-white/10 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Enviar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingToId(null);
                              setReplyBody('');
                            }}
                            className="px-3 py-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white text-xs transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    )}

                    {replies.length > 0 && (
                      <div className="mt-4 pl-4 sm:pl-6 space-y-4 border-t border-slate-200/80 dark:border-white/5 pt-4">
                        {replies.map((reply) => {
                          const replyLiked = likedCommentIds.includes(reply.id);
                          return (
                            <div key={reply.id} className="flex items-start gap-3">
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                                  reply.authorRole === 'creator'
                                    ? 'bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200 dark:bg-fuchsia-500/20 dark:text-fuchsia-300 dark:border-fuchsia-400/30'
                                    : 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-white/5 dark:text-slate-300 dark:border-white/10'
                                }`}
                              >
                                {reply.authorName.slice(0, 2).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                                  <span className="font-semibold text-slate-900 dark:text-white">
                                    {reply.authorName}
                                  </span>
                                  {reply.authorRole === 'creator' && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-fuchsia-600 dark:text-fuchsia-400 font-medium">
                                        Criador
                                      </span>
                                    </>
                                  )}
                                  <span aria-hidden="true">·</span>
                                  <span>{reply.createdAt}</span>
                                </div>
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                  {reply.body}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => onToggleLikeComment(reply.id)}
                                  className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                    replyLiked
                                      ? 'text-sky-600 dark:text-sky-400'
                                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                  }`}
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span className="font-mono tabular-nums">{reply.likes}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
