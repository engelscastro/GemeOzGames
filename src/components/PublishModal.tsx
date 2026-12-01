import { useState, FormEvent, useEffect } from 'react';
import { X, Video, Newspaper, Check, Layers, Trash2 } from 'lucide-react';
import {
  ArtworkTheme,
  BannerSlide,
  ModSlideTheme,
  NewsArticle,
  NewsCategory,
  UserProfile,
  VideoCategory,
  VideoItem,
} from '../types';
import { PRESET_PROFILES } from '../data/seedData';
import {
  extractYouTubeId,
  parseDurationToSeconds,
  validateHttpsImageUrl,
} from '../lib/supabaseStore';

interface PublishModalProps {
  isOpen: boolean;
  initialTab?: 'video' | 'news' | 'banner';
  currentProfile: UserProfile;
  bannerSlides: BannerSlide[];
  onSelectProfile: (profile: UserProfile) => void;
  onClose: () => void;
  onPublishVideo: (video: VideoItem) => void;
  onPublishNews: (article: NewsArticle) => void;
  onAddBannerSlide: (slide: BannerSlide) => void;
  onDeleteBannerSlide: (slideId: string) => void;
}

const VIDEO_CATEGORIES: VideoCategory[] = [
  'Desafios 1v1',
  'Séries Co-op',
  'Terror',
  'Setup & Bastidores',
  'Lives & Cortes',
];

const NEWS_CATEGORIES: NewsCategory[] = ['Lançamentos', 'Campeonatos', 'Bastidores', 'Agenda'];

const ARTWORK_OPTIONS: Array<{ value: ArtworkTheme; label: string }> = [
  { value: 'twins-duel', label: 'Duelo Azul & Roxo' },
  { value: 'official-banner', label: 'Arte Oficial GêmeosGames' },
  { value: 'coop-horror', label: 'Corredor de Terror Co-op' },
  { value: 'battle-arena', label: 'Arena Tática Competitiva' },
  { value: 'retro-speedrun', label: 'Speedrun Retrô' },
  { value: 'setup-studio', label: 'Estúdio Duplo & Setup' },
  { value: 'open-world', label: 'Mundo Aberto Eclipse' },
  { value: 'championship', label: 'Campeonato & Troféu' },
];

const MOD_THEME_OPTIONS: Array<{ value: ModSlideTheme; label: string }> = [
  { value: 'mc-dimension', label: 'Portal Dimensional & Cristais' },
  { value: 'mc-biomes', label: 'Biomas Luminosos & Templo' },
  { value: 'mc-boss', label: 'Chefão & Armas Gêmeas' },
  { value: 'mc-beta', label: 'Bancada de Crafting & Beta' },
];

export function PublishModal({
  isOpen,
  initialTab = 'video',
  currentProfile,
  bannerSlides,
  onSelectProfile,
  onClose,
  onPublishVideo,
  onPublishNews,
  onAddBannerSlide,
  onDeleteBannerSlide,
}: PublishModalProps) {
  const [tab, setTab] = useState<'video' | 'news' | 'banner'>(initialTab);
  const [feedback, setFeedback] = useState('');

  // Video fields
  const [vTitle, setVTitle] = useState('');
  const [vDescription, setVDescription] = useState('');
  const [vCategory, setVCategory] = useState<VideoCategory>('Desafios 1v1');
  const [vSeries, setVSeries] = useState('Duelo dos Gêmeos · Temp. 3');
  const [vDuration, setVDuration] = useState('22:15');
  const [vYoutubeUrl, setVYoutubeUrl] = useState('');
  const [vArtwork, setVArtwork] = useState<ArtworkTheme>('twins-duel');
  const [vFeatured, setVFeatured] = useState(false);

  // News fields
  const [nTitle, setNTitle] = useState('');
  const [nSummary, setNSummary] = useState('');
  const [nContent, setNContent] = useState('');
  const [nCategory, setNCategory] = useState<NewsCategory>('Lançamentos');
  const [nArtwork, setNArtwork] = useState<ArtworkTheme>('championship');

  // Minecraft Mod Banner fields
  const [bKicker, setBKicker] = useState('Novidade do Mod · Minecraft');
  const [bTitle, setBTitle] = useState('');
  const [bDescription, setBDescription] = useState('');
  const [bVersion, setBVersion] = useState('Minecraft 1.21 · Forge & NeoForge');
  const [bTheme, setBTheme] = useState<ModSlideTheme>('mc-dimension');
  const [bImageUrl, setBImageUrl] = useState('');
  const [bHighlights, setBHighlights] = useState('');
  const [bCtaLabel, setBCtaLabel] = useState('Ver novidades do mod');
  const [bCtaAction, setBCtaAction] = useState<'mod-details' | 'forum' | 'videos'>('mod-details');

  const [error, setError] = useState('');

  useEffect(() => {
    setTab(initialTab);
    setError('');
    setFeedback('');
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const detectedYoutubeId = extractYouTubeId(vYoutubeUrl);

  function handleVideoSubmit(e: FormEvent) {
    e.preventDefault();
    if (vTitle.trim().length < 5) {
      setError('Digite um título com pelo menos 5 caracteres.');
      return;
    }
    if (vDescription.trim().length < 10) {
      setError('Adicione uma descrição para os inscritos.');
      return;
    }
    if (vYoutubeUrl.trim() && !detectedYoutubeId) {
      setError('Link do YouTube inválido. Use um link youtube.com/watch?v=... ou youtu.be/...');
      return;
    }

    const durationText = /^\d{1,2}:\d{2}(:\d{2})?$/.test(vDuration.trim())
      ? vDuration.trim()
      : '18:00';

    const newVideo: VideoItem = {
      id: `vid-${Date.now()}`,
      title: vTitle.trim().slice(0, 140),
      description: vDescription.trim().slice(0, 1200),
      category: vCategory,
      series: vSeries.trim().slice(0, 60) || 'Canal GêmeosGames',
      duration: durationText,
      durationSeconds: parseDurationToSeconds(durationText),
      views: 1,
      likes: 1,
      publishedAt: 'Agora mesmo',
      author: 'GêmeosGames',
      artworkTheme: vArtwork,
      youtubeId: detectedYoutubeId,
      featured: vFeatured,
      chapters: [
        { time: '00:00', seconds: 0, label: 'Introdução dos Gêmeos' },
        {
          time: '05:00',
          seconds: Math.min(300, Math.floor(parseDurationToSeconds(durationText) / 3)),
          label: 'Momento principal do episódio',
        },
      ],
    };

    setError('');
    onPublishVideo(newVideo);
    setVTitle('');
    setVDescription('');
    setVYoutubeUrl('');
    setFeedback('Vídeo publicado no catálogo do GêmeosGames.');
    window.setTimeout(() => {
      onClose();
    }, 900);
  }

  function handleNewsSubmit(e: FormEvent) {
    e.preventDefault();
    if (nTitle.trim().length < 6) {
      setError('Digite uma manchete com pelo menos 6 caracteres.');
      return;
    }
    if (nSummary.trim().length < 10 || nContent.trim().length < 20) {
      setError('Preencha o resumo e o texto completo da notícia.');
      return;
    }

    const paragraphs = nContent
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const words = nContent.trim().split(/\s+/).length;
    const mins = Math.max(1, Math.round(words / 180));

    const newArticle: NewsArticle = {
      id: `news-${Date.now()}`,
      title: nTitle.trim().slice(0, 140),
      summary: nSummary.trim().slice(0, 300),
      content: paragraphs,
      category: nCategory,
      author:
        currentProfile.role === 'creator' ? currentProfile.name : 'Lucas (Gêmeo Azul)',
      publishedAt: 'Agora mesmo',
      readTime: `${mins} min de leitura`,
      likes: 1,
      artworkTheme: nArtwork,
      featured: false,
    };

    setError('');
    onPublishNews(newArticle);
    setNTitle('');
    setNSummary('');
    setNContent('');
    setFeedback('Notícia publicada no portal.');
    window.setTimeout(() => {
      onClose();
    }, 900);
  }

  function handleBannerSubmit(e: FormEvent) {
    e.preventDefault();
    if (bTitle.trim().length < 5) {
      setError('Digite um título para o slide do mod (mínimo 5 caracteres).');
      return;
    }
    if (bDescription.trim().length < 10) {
      setError('Escreva uma descrição do que você está mostrando neste slide.');
      return;
    }
    const safeUrl = bImageUrl.trim() ? validateHttpsImageUrl(bImageUrl) : undefined;
    if (bImageUrl.trim() && !safeUrl) {
      setError('A URL da imagem do mod precisa começar com https://');
      return;
    }

    const parsedHighlights = bHighlights
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 5);

    const newSlide: BannerSlide = {
      id: `mod-slide-${Date.now()}`,
      kicker: bKicker.trim().slice(0, 70) || 'Mod de Minecraft',
      title: bTitle.trim().slice(0, 120),
      description: bDescription.trim().slice(0, 420),
      ctaLabel: bCtaLabel.trim().slice(0, 40) || 'Ver novidades do mod',
      ctaAction: bCtaAction,
      theme: bTheme,
      imageUrl: safeUrl,
      versionLabel: bVersion.trim().slice(0, 60) || 'Minecraft 1.21',
      highlights: parsedHighlights,
    };

    setError('');
    onAddBannerSlide(newSlide);
    setBTitle('');
    setBDescription('');
    setBImageUrl('');
    setBHighlights('');
    setFeedback('Novo slide do mod adicionado ao banner rotativo.');
    window.setTimeout(() => {
      onClose();
    }, 900);
  }

  const inputClass =
    'w-full bg-slate-50 dark:bg-[#111520] border border-slate-300 dark:border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500';
  const labelClass = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 dark:bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Estúdio GêmeosGames"
    >
      <div className="min-h-screen flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl bg-white dark:bg-[#0E121B] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-200 dark:border-white/10">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Estúdio GêmeosGames
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Publique vídeos e notícias ou alterne seu perfil ativo na comunidade
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/5 transition-colors cursor-pointer"
              aria-label="Fechar estúdio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Active Identity Switcher */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Perfil ativo para comentários e postagens
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {PRESET_PROFILES.map((profile) => {
                  const active = currentProfile.handle === profile.handle;
                  return (
                    <button
                      key={profile.handle}
                      type="button"
                      onClick={() => onSelectProfile(profile)}
                      className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-50 border-sky-400 text-slate-900 dark:bg-sky-500/15 dark:border-sky-400/60 dark:text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#111520] dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      <p className="text-xs font-semibold truncate">{profile.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {profile.role === 'creator' ? 'Criador do canal' : 'Inscrito da comunidade'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Publish Mode Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-xl overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setTab('video');
                  setError('');
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'video'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                <span>Vídeo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('news');
                  setError('');
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'news'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Newspaper className="w-4 h-4" aria-hidden="true" />
                <span>Notícia</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('banner');
                  setError('');
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'banner'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>Banner do Mod</span>
              </button>
            </div>

            {feedback ? (
              <div className="py-10 text-center space-y-2">
                <div className="w-11 h-11 rounded-full bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400 flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5" />
                </div>
                <p className="text-base font-semibold text-slate-900 dark:text-white">{feedback}</p>
              </div>
            ) : tab === 'video' ? (
              <form onSubmit={handleVideoSubmit} className="space-y-4">
                <div>
                  <label htmlFor="v-title" className={labelClass}>
                    Título do vídeo
                  </label>
                  <input
                    id="v-title"
                    type="text"
                    maxLength={140}
                    value={vTitle}
                    onChange={(e) => setVTitle(e.target.value)}
                    placeholder="Ex.: Desafio 1v1 sem HUD — Quem consegue vencer primeiro?"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="v-cat" className={labelClass}>
                      Categoria
                    </label>
                    <select
                      id="v-cat"
                      value={vCategory}
                      onChange={(e) => setVCategory(e.target.value as VideoCategory)}
                      className={inputClass}
                    >
                      {VIDEO_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="v-series" className={labelClass}>
                      Série / Playlist
                    </label>
                    <input
                      id="v-series"
                      type="text"
                      maxLength={60}
                      value={vSeries}
                      onChange={(e) => setVSeries(e.target.value)}
                      placeholder="Ex.: Duelo dos Gêmeos · Temp. 3"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="v-yt" className={labelClass}>
                      Link do YouTube (opcional)
                    </label>
                    <input
                      id="v-yt"
                      type="url"
                      value={vYoutubeUrl}
                      onChange={(e) => setVYoutubeUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className={inputClass}
                    />
                    {detectedYoutubeId && (
                      <p className="text-xs text-sky-600 dark:text-sky-400 mt-1">
                        Player oficial do YouTube pronto para incorporação ({detectedYoutubeId}).
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="v-dur" className={labelClass}>
                      Duração
                    </label>
                    <input
                      id="v-dur"
                      type="text"
                      value={vDuration}
                      onChange={(e) => setVDuration(e.target.value)}
                      placeholder="20:45"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="v-art" className={labelClass}>
                    Capa visual do catálogo
                  </label>
                  <select
                    id="v-art"
                    value={vArtwork}
                    onChange={(e) => setVArtwork(e.target.value as ArtworkTheme)}
                    className={inputClass}
                  >
                    {ARTWORK_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="v-desc" className={labelClass}>
                    Descrição do vídeo
                  </label>
                  <textarea
                    id="v-desc"
                    rows={3}
                    maxLength={1200}
                    value={vDescription}
                    onChange={(e) => setVDescription(e.target.value)}
                    placeholder="Conte o que acontece no episódio e convide os inscritos para comentar..."
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <label className="inline-flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vFeatured}
                    onChange={(e) => setVFeatured(e.target.checked)}
                    className="rounded border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-[#111520] accent-sky-600 dark:accent-sky-500"
                  />
                  <span>Destacar este vídeo na estreia da página inicial</span>
                </label>

                {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Publicar vídeo
                  </button>
                </div>
              </form>
            ) : tab === 'news' ? (
              <form onSubmit={handleNewsSubmit} className="space-y-4">
                <div>
                  <label htmlFor="n-title" className={labelClass}>
                    Manchete da notícia
                  </label>
                  <input
                    id="n-title"
                    type="text"
                    maxLength={140}
                    value={nTitle}
                    onChange={(e) => setNTitle(e.target.value)}
                    placeholder="Ex.: Nova maratona Co-op confirmada para este fim de semana"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="n-cat" className={labelClass}>
                      Editoria
                    </label>
                    <select
                      id="n-cat"
                      value={nCategory}
                      onChange={(e) => setNCategory(e.target.value as NewsCategory)}
                      className={inputClass}
                    >
                      {NEWS_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="n-art" className={labelClass}>
                      Capa visual
                    </label>
                    <select
                      id="n-art"
                      value={nArtwork}
                      onChange={(e) => setNArtwork(e.target.value as ArtworkTheme)}
                      className={inputClass}
                    >
                      {ARTWORK_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="n-summary" className={labelClass}>
                    Resumo curto
                  </label>
                  <input
                    id="n-summary"
                    type="text"
                    maxLength={300}
                    value={nSummary}
                    onChange={(e) => setNSummary(e.target.value)}
                    placeholder="Uma frase que apresente a novidade na vitrine do site..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="n-body" className={labelClass}>
                    Texto completo (separe parágrafos com Enter)
                  </label>
                  <textarea
                    id="n-body"
                    rows={5}
                    value={nContent}
                    onChange={(e) => setNContent(e.target.value)}
                    placeholder="Escreva todos os detalhes da novidade para a comunidade..."
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Publicar notícia
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <form onSubmit={handleBannerSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="b-kicker" className={labelClass}>
                        Etiqueta do destaque
                      </label>
                      <input
                        id="b-kicker"
                        type="text"
                        maxLength={70}
                        value={bKicker}
                        onChange={(e) => setBKicker(e.target.value)}
                        placeholder="Ex.: Novo Bioma · Devlog #05"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="b-version" className={labelClass}>
                        Versão / Compatibilidade
                      </label>
                      <input
                        id="b-version"
                        type="text"
                        maxLength={60}
                        value={bVersion}
                        onChange={(e) => setBVersion(e.target.value)}
                        placeholder="Minecraft 1.21 · Forge & NeoForge"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="b-title" className={labelClass}>
                      Título do slide do mod
                    </label>
                    <input
                      id="b-title"
                      type="text"
                      maxLength={120}
                      value={bTitle}
                      onChange={(e) => setBTitle(e.target.value)}
                      placeholder="Ex.: Novo Dragão de Cobalto e Armadura Elemental"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="b-desc" className={labelClass}>
                      Descrição do recurso do mod
                    </label>
                    <textarea
                      id="b-desc"
                      rows={3}
                      maxLength={420}
                      value={bDescription}
                      onChange={(e) => setBDescription(e.target.value)}
                      placeholder="Explique a mecânica, mob, bloco ou bioma que você está criando..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="b-theme" className={labelClass}>
                        Arte voxel do banner
                      </label>
                      <select
                        id="b-theme"
                        value={bTheme}
                        onChange={(e) => setBTheme(e.target.value as ModSlideTheme)}
                        className={inputClass}
                      >
                        {MOD_THEME_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="b-img" className={labelClass}>
                        Screenshot do mod (URL https:// opcional)
                      </label>
                      <input
                        id="b-img"
                        type="url"
                        value={bImageUrl}
                        onChange={(e) => setBImageUrl(e.target.value)}
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="b-cta" className={labelClass}>
                        Texto do botão
                      </label>
                      <input
                        id="b-cta"
                        type="text"
                        maxLength={40}
                        value={bCtaLabel}
                        onChange={(e) => setBCtaLabel(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="b-action" className={labelClass}>
                        Ação do botão
                      </label>
                      <select
                        id="b-action"
                        value={bCtaAction}
                        onChange={(e) =>
                          setBCtaAction(e.target.value as 'mod-details' | 'forum' | 'videos')
                        }
                        className={inputClass}
                      >
                        <option value="mod-details">Abrir detalhes e comentários do mod</option>
                        <option value="forum">Ir para o fórum da comunidade</option>
                        <option value="videos">Ir para os vídeos do canal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="b-highlights" className={labelClass}>
                      Destaques técnicos (um por linha, opcional)
                    </label>
                    <textarea
                      id="b-highlights"
                      rows={2}
                      value={bHighlights}
                      onChange={(e) => setBHighlights(e.target.value)}
                      placeholder={'Novo minério raro nas cavernas\nCompatível com multiplayer co-op'}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                  <div className="flex items-center justify-end gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Adicionar ao banner
                    </button>
                  </div>
                </form>

                {bannerSlides.length > 1 && (
                  <div className="pt-5 border-t border-slate-200 dark:border-white/10 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Slides ativos no banner ({bannerSlides.length})
                    </p>
                    <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111520]">
                      {bannerSlides.map((slide, idx) => (
                        <div
                          key={slide.id}
                          className="px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {String(idx + 1).padStart(2, '0')}. {slide.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {slide.versionLabel}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteBannerSlide(slide.id)}
                            aria-label={`Remover slide ${slide.title}`}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
