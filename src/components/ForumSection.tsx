import { useState, FormEvent, useMemo } from 'react';
import {
  ChevronUp,
  MessageSquare,
  Plus,
  Search,
  X,
  Send,
  ArrowLeft,
} from 'lucide-react';
import { ForumCategory, ForumTopic, UserProfile } from '../types';

const FORUM_CATEGORIES: Array<'Todas' | ForumCategory> = [
  'Todas',
  'Sugestões de Jogos',
  'Teorias & Lore',
  'Procurando Duo',
  'Setup & Hardware',
  'Pergunte aos Gêmeos',
];

type SortKey = 'recent' | 'votes' | 'replies';

interface ForumSectionProps {
  topics: ForumTopic[];
  upvotedTopicIds: string[];
  upvotedReplyIds: string[];
  currentProfile: UserProfile;
  onCreateTopic: (payload: {
    title: string;
    body: string;
    category: ForumCategory;
    authorName: string;
    authorRole: 'creator' | 'subscriber';
  }) => void;
  onAddReply: (payload: {
    topicId: string;
    body: string;
    authorName: string;
    authorRole: 'creator' | 'subscriber';
  }) => void;
  onToggleUpvoteTopic: (topicId: string) => void;
  onToggleUpvoteReply: (topicId: string, replyId: string) => void;
}

export function ForumSection({
  topics,
  upvotedTopicIds,
  upvotedReplyIds,
  currentProfile,
  onCreateTopic,
  onAddReply,
  onToggleUpvoteTopic,
  onToggleUpvoteReply,
}: ForumSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | ForumCategory>('Todas');
  const [sortBy, setSortBy] = useState<SortKey>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // New topic form state
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newCategory, setNewCategory] = useState<ForumCategory>('Sugestões de Jogos');
  const [customAuthor, setCustomAuthor] = useState(currentProfile.name);
  const [formError, setFormError] = useState('');

  // Reply form state
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState('');

  const activeTopic = useMemo(
    () => topics.find((t) => t.id === activeTopicId) ?? null,
    [topics, activeTopicId]
  );

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = topics.filter((topic) => {
      const catMatch = selectedCategory === 'Todas' || topic.category === selectedCategory;
      const textMatch =
        !q ||
        topic.title.toLowerCase().includes(q) ||
        topic.body.toLowerCase().includes(q) ||
        topic.authorName.toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    return [...list].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      if (sortBy === 'votes') return b.upvotes - a.upvotes;
      if (sortBy === 'replies') return b.replies.length - a.replies.length;
      return 0;
    });
  }, [topics, selectedCategory, searchQuery, sortBy]);

  const resolvedAuthor =
    currentProfile.role === 'creator'
      ? currentProfile.name
      : customAuthor.trim() || currentProfile.name;

  function handleCreateSubmit(e: FormEvent) {
    e.preventDefault();
    const t = newTitle.trim();
    const b = newBody.trim();
    if (t.length < 6) {
      setFormError('O título precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (b.length < 10) {
      setFormError('Escreva mais detalhes no corpo do tópico (mínimo 10 caracteres).');
      return;
    }
    setFormError('');
    onCreateTopic({
      title: t.slice(0, 140),
      body: b.slice(0, 1500),
      category: newCategory,
      authorName: resolvedAuthor.slice(0, 40),
      authorRole: currentProfile.role,
    });
    setNewTitle('');
    setNewBody('');
    setIsCreating(false);
  }

  function handleReplySubmit(e: FormEvent) {
    e.preventDefault();
    if (!activeTopic) return;
    const trimmed = replyText.trim();
    if (trimmed.length < 2) {
      setReplyError('Escreva sua resposta antes de enviar.');
      return;
    }
    setReplyError('');
    onAddReply({
      topicId: activeTopic.id,
      body: trimmed.slice(0, 1000),
      authorName: resolvedAuthor.slice(0, 40),
      authorRole: currentProfile.role,
    });
    setReplyText('');
  }

  return (
    <section
      id="forum"
      className="py-20 lg:py-28 border-t border-slate-200 dark:border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
              Comunidade oficial dos inscritos
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
              Fórum GêmeosGames
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Sugira os próximos jogos do canal, monte sua dupla para a Copa, compartilhe teorias e
              troque dicas de setup com outros inscritos.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsCreating(true);
              setActiveTopicId(null);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Novo tópico</span>
          </button>
        </div>

        {/* Inline New Topic Composer */}
        {isCreating && (
          <div className="mb-10 bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Abrir nova discussão
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Publicando como{' '}
                  <span className="text-slate-900 dark:text-slate-200 font-medium">
                    {resolvedAuthor}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/5 transition-colors cursor-pointer"
                aria-label="Fechar formulário"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="forum-cat"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Categoria
                  </label>
                  <select
                    id="forum-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ForumCategory)}
                    className="w-full bg-slate-50 dark:bg-[#090B10] border border-slate-300 dark:border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                  >
                    {FORUM_CATEGORIES.filter((c) => c !== 'Todas').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {currentProfile.role === 'subscriber' && (
                  <div>
                    <label
                      htmlFor="forum-author"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Seu apelido
                    </label>
                    <input
                      id="forum-author"
                      type="text"
                      maxLength={40}
                      value={customAuthor}
                      onChange={(e) => setCustomAuthor(e.target.value)}
                      placeholder="Seu nickname"
                      className="w-full bg-slate-50 dark:bg-[#090B10] border border-slate-300 dark:border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="forum-title"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Título do tópico
                </label>
                <input
                  id="forum-title"
                  type="text"
                  maxLength={140}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex.: Sugestão de desafio 1v1 no novo mapa de inverno"
                  className="w-full bg-slate-50 dark:bg-[#090B10] border border-slate-300 dark:border-white/10 rounded-lg px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label
                  htmlFor="forum-body"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Mensagem
                </label>
                <textarea
                  id="forum-body"
                  rows={4}
                  maxLength={1500}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Explique sua ideia, dúvida ou convite para a comunidade..."
                  className="w-full bg-slate-50 dark:bg-[#090B10] border border-slate-300 dark:border-white/10 rounded-lg px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 resize-none"
                />
              </div>

              {formError && <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Publicar tópico
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Active Topic Detail View OR Topic Directory */}
        {activeTopic ? (
          <div className="bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 space-y-8">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => setActiveTopicId(null)}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Voltar para todos os tópicos</span>
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {activeTopic.category}
              </span>
            </div>

            <div className="flex items-start gap-5">
              <button
                type="button"
                onClick={() => onToggleUpvoteTopic(activeTopic.id)}
                aria-label="Votar neste tópico"
                className={`flex flex-col items-center justify-center w-12 py-2.5 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                  upvotedTopicIds.includes(activeTopic.id)
                    ? 'bg-sky-50 border-sky-300 text-sky-700 dark:bg-sky-500/15 dark:border-sky-400/50 dark:text-sky-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#090B10] dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25'
                }`}
              >
                <ChevronUp className="w-5 h-5" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold tabular-nums mt-0.5">
                  {activeTopic.upvotes}
                </span>
              </button>

              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {activeTopic.authorName}
                  </span>
                  {activeTopic.authorRole === 'creator' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-sky-600 dark:text-sky-400 font-medium">Criador</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{activeTopic.createdAt}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug [text-wrap:balance]">
                  {activeTopic.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line max-w-[70ch]">
                  {activeTopic.body}
                </p>
              </div>
            </div>

            {/* Thread Replies */}
            <div className="pt-6 border-t border-slate-200 dark:border-white/10 space-y-6">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Respostas{' '}
                <span className="font-mono text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums ml-1">
                  ({activeTopic.replies.length})
                </span>
              </h4>

              {activeTopic.replies.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Nenhuma resposta ainda. Escreva a primeira resposta abaixo.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {activeTopic.replies.map((reply) => {
                    const replyVoted = upvotedReplyIds.includes(reply.id);
                    return (
                      <div key={reply.id} className="py-5 first:pt-1 flex items-start gap-4">
                        <button
                          type="button"
                          onClick={() => onToggleUpvoteReply(activeTopic.id, reply.id)}
                          aria-label="Curtir resposta"
                          className={`flex flex-col items-center justify-center w-10 py-1.5 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                            replyVoted
                              ? 'bg-sky-50 border-sky-300 text-sky-700 dark:bg-sky-500/15 dark:border-sky-400/50 dark:text-sky-300'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 dark:bg-[#090B10] dark:border-white/10 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          <span className="font-mono text-[11px] tabular-nums">
                            {reply.upvotes}
                          </span>
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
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
                          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                            {reply.body}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Add Reply Form */}
              <form
                onSubmit={handleReplySubmit}
                className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3"
              >
                <label
                  htmlFor="reply-box"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Responder como{' '}
                  <span className="text-slate-900 dark:text-white font-semibold">
                    {resolvedAuthor}
                  </span>
                </label>
                <textarea
                  id="reply-box"
                  rows={3}
                  maxLength={1000}
                  value={replyText}
                  onChange={(e) => {
                    setReplyText(e.target.value);
                    if (replyError) setReplyError('');
                  }}
                  placeholder="Compartilhe sua resposta com a comunidade..."
                  className="w-full bg-slate-50 dark:bg-[#090B10] border border-slate-300 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 resize-none"
                />
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-rose-600 dark:text-rose-400">{replyError}</span>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Enviar resposta</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Forum Toolbar: Category Filters + Search + Sort */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shelf-scroll">
                {FORUM_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold'
                          : 'bg-white text-slate-700 hover:text-slate-950 border border-slate-200 dark:bg-[#111520] dark:text-slate-300 dark:hover:text-white dark:border-white/10'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar no fórum..."
                    className="w-full sm:w-56 bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="inline-flex items-center p-1 bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-lg">
                  {(
                    [
                      ['recent', 'Recentes'],
                      ['votes', 'Mais votados'],
                      ['replies', 'Debatidos'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSortBy(key)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        sortBy === key
                          ? 'bg-slate-900 text-white dark:bg-white/10 dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Clean Hairline-Divided Thread List */}
            <div className="bg-white dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-2xl divide-y divide-slate-200 dark:divide-white/10 overflow-hidden">
              {filteredTopics.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Nenhum tópico encontrado para esse filtro.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tente outra busca ou clique em Novo tópico para começar essa discussão.
                  </p>
                </div>
              ) : (
                filteredTopics.map((topic) => {
                  const hasCreatorReply = topic.replies.some((r) => r.authorRole === 'creator');
                  const isVoted = upvotedTopicIds.includes(topic.id);

                  return (
                    <article
                      key={topic.id}
                      className="p-5 sm:p-6 hover:bg-slate-50 dark:hover:bg-white/[0.025] transition-colors flex items-start gap-4 sm:gap-5"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleUpvoteTopic(topic.id)}
                        aria-label={`Votar em ${topic.title}`}
                        className={`flex flex-col items-center justify-center w-12 py-2 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                          isVoted
                            ? 'bg-sky-50 border-sky-300 text-sky-700 dark:bg-sky-500/15 dark:border-sky-400/50 dark:text-sky-300'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#090B10] dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25'
                        }`}
                      >
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        <span className="font-mono text-xs font-semibold tabular-nums mt-0.5">
                          {topic.upvotes}
                        </span>
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                          <span className="text-sky-600 dark:text-sky-400 font-medium">
                            {topic.category}
                          </span>
                          {topic.pinned && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-600 dark:text-amber-400 font-medium">
                                Fixado
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{topic.authorName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{topic.createdAt}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTopicId(topic.id)}
                          className="text-left group cursor-pointer block w-full"
                        >
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors leading-snug">
                            {topic.title}
                          </h3>
                          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {topic.body}
                          </p>
                        </button>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-slate-500 dark:text-slate-400">
                          <button
                            type="button"
                            onClick={() => setActiveTopicId(topic.id)}
                            className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="font-mono tabular-nums">
                              {topic.replies.length}{' '}
                              {topic.replies.length === 1 ? 'resposta' : 'respostas'}
                            </span>
                          </button>

                          {hasCreatorReply && (
                            <span className="text-fuchsia-600 dark:text-fuchsia-400 font-medium">
                              Respondido pelos Gêmeos
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
