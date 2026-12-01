import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowRight,
  X,
  Check,
  Plus,
} from 'lucide-react';
import { BannerSlide, CommentItem, ModSlideTheme, UserProfile } from '../types';
import { CommentSection } from './CommentSection';

interface MinecraftModBannerProps {
  slides: BannerSlide[];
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
  onOpenManageBanner: () => void;
}

function VoxelModArtwork({
  theme,
  title,
  imageUrl,
}: {
  theme: ModSlideTheme;
  title: string;
  imageUrl?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover object-center"
      />
    );
  }

  return (
    <div className="relative w-full h-full bg-[#0A0E17] overflow-hidden" aria-label={title}>
      {theme === 'mc-dimension' && (
        <svg viewBox="0 0 640 400" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="mcDimBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#081226" />
              <stop offset="55%" stopColor="#0D1220" />
              <stop offset="100%" stopColor="#240B2B" />
            </linearGradient>
            <linearGradient id="portalGlow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#D946EF" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#mcDimBg)" />
          {/* Subtle voxel pixel grid */}
          <g stroke="#38BDF8" strokeOpacity="0.08" strokeWidth="1">
            {Array.from({ length: 17 }).map((_, i) => (
              <line key={`v-${i}`} x1={i * 40} y1="0" x2={i * 40} y2="400" />
            ))}
            {Array.from({ length: 11 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 40} x2="640" y2={i * 40} />
            ))}
          </g>
          {/* Floating voxel blocks */}
          <g>
            <rect x="76" y="100" width="44" height="44" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <rect x="86" y="110" width="10" height="10" fill="#38BDF8" />
            <rect x="102" y="124" width="8" height="8" fill="#38BDF8" />

            <rect x="516" y="88" width="48" height="48" fill="#1E1B2E" stroke="#E879F9" strokeWidth="2" />
            <rect x="528" y="100" width="10" height="10" fill="#E879F9" />
            <rect x="542" y="116" width="10" height="10" fill="#D946EF" />
          </g>
          {/* Minecraft Obsidian & Crystal Portal Frame */}
          <g>
            {/* Portal interior */}
            <rect x="240" y="92" width="160" height="220" fill="url(#portalGlow)" fillOpacity="0.45" />
            <rect x="256" y="108" width="128" height="188" fill="#0EA5E9" fillOpacity="0.18" />
            <rect x="280" y="132" width="80" height="140" fill="#D946EF" fillOpacity="0.22" />
            {/* Obsidian blocks around portal */}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect
                key={`top-${i}`}
                x={200 + i * 40}
                y={52}
                width="40"
                height="40"
                fill="#131926"
                stroke="#334155"
                strokeWidth="2"
              />
            ))}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect
                key={`bot-${i}`}
                x={200 + i * 40}
                y={312}
                width="40"
                height="40"
                fill="#131926"
                stroke="#334155"
                strokeWidth="2"
              />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={`side-${i}`}>
                <rect
                  x={200}
                  y={92 + i * 44}
                  width="40"
                  height="44"
                  fill="#131926"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <rect
                  x={400}
                  y={92 + i * 44}
                  width="40"
                  height="44"
                  fill="#131926"
                  stroke="#334155"
                  strokeWidth="2"
                />
              </g>
            ))}
            {/* Corner rune highlights */}
            <rect x="212" y="64" width="16" height="16" fill="#38BDF8" />
            <rect x="412" y="64" width="16" height="16" fill="#E879F9" />
            <rect x="212" y="324" width="16" height="16" fill="#38BDF8" />
            <rect x="412" y="324" width="16" height="16" fill="#E879F9" />
          </g>
          {/* Voxel ground strip */}
          <rect x="0" y="352" width="640" height="48" fill="#0F172A" />
          <rect x="0" y="352" width="640" height="8" fill="#10B981" fillOpacity="0.65" />
        </svg>
      )}

      {theme === 'mc-biomes' && (
        <svg viewBox="0 0 640 400" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="biomeSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#071521" />
              <stop offset="65%" stopColor="#0D1C2E" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#biomeSky)" />
          {/* Blocky Moon */}
          <rect x="488" y="48" width="52" height="52" fill="#E2E8F0" fillOpacity="0.9" />
          <rect x="496" y="56" width="14" height="14" fill="#CBD5E1" />
          {/* Voxel Trees */}
          <g>
            <rect x="128" y="210" width="28" height="120" fill="#475569" />
            <rect x="86" y="138" width="112" height="72" fill="#0EA5E9" fillOpacity="0.72" />
            <rect x="106" y="106" width="72" height="36" fill="#38BDF8" fillOpacity="0.85" />

            <rect x="442" y="226" width="28" height="104" fill="#475569" />
            <rect x="400" y="156" width="112" height="70" fill="#A855F7" fillOpacity="0.72" />
            <rect x="420" y="124" width="72" height="34" fill="#E879F9" fillOpacity="0.82" />
          </g>
          {/* Stepped Voxel Temple Center */}
          <g>
            <rect x="234" y="278" width="172" height="52" fill="#1E293B" stroke="#334155" strokeWidth="2" />
            <rect x="262" y="236" width="116" height="42" fill="#1E293B" stroke="#334155" strokeWidth="2" />
            <rect x="292" y="198" width="56" height="38" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <rect x="308" y="288" width="24" height="42" fill="#090B10" />
            <rect x="312" y="210" width="16" height="14" fill="#F59E0B" />
          </g>
          {/* Voxel Grass & Dirt Layers */}
          <rect x="0" y="330" width="640" height="14" fill="#10B981" fillOpacity="0.8" />
          <rect x="0" y="344" width="640" height="56" fill="#1E293B" />
          <g fill="#38BDF8" fillOpacity="0.7">
            <rect x="84" y="362" width="14" height="14" />
            <rect x="240" y="370" width="12" height="12" />
            <rect x="520" y="360" width="14" height="14" fill="#E879F9" />
          </g>
        </svg>
      )}

      {theme === 'mc-boss' && (
        <svg viewBox="0 0 640 400" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="bossBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0A1429" />
              <stop offset="50%" stopColor="#120F21" />
              <stop offset="100%" stopColor="#260A24" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#bossBg)" />
          {/* Blocky Citadel Pillars */}
          <rect x="74" y="80" width="52" height="270" fill="#161D2F" stroke="#334155" strokeWidth="2" />
          <rect x="514" y="80" width="52" height="270" fill="#161D2F" stroke="#334155" strokeWidth="2" />
          {/* Boss Voxel Crowned Silhouette */}
          <g>
            <rect x="256" y="128" width="128" height="128" fill="#111827" stroke="#E879F9" strokeWidth="2.5" />
            {/* Crown voxels */}
            <rect x="266" y="96" width="22" height="32" fill="#F59E0B" />
            <rect x="309" y="84" width="22" height="44" fill="#F59E0B" />
            <rect x="352" y="96" width="22" height="32" fill="#F59E0B" />
            <rect x="266" y="114" width="108" height="14" fill="#F59E0B" />
            {/* Twin glowing eyes */}
            <rect x="282" y="172" width="26" height="16" fill="#38BDF8" />
            <rect x="332" y="172" width="26" height="16" fill="#E879F9" />
            {/* Chest core */}
            <rect x="220" y="264" width="200" height="86" fill="#171E31" stroke="#334155" strokeWidth="2" />
            <rect x="304" y="284" width="32" height="32" fill="#38BDF8" fillOpacity="0.8" />
          </g>
          {/* Twin Pixel Blades */}
          <g fill="#38BDF8">
            <rect x="150" y="260" width="14" height="14" />
            <rect x="164" y="246" width="14" height="14" />
            <rect x="178" y="232" width="14" height="14" />
            <rect x="192" y="218" width="14" height="14" />
          </g>
          <g fill="#E879F9">
            <rect x="476" y="260" width="14" height="14" />
            <rect x="462" y="246" width="14" height="14" />
            <rect x="448" y="232" width="14" height="14" />
            <rect x="434" y="218" width="14" height="14" />
          </g>
          <rect x="0" y="350" width="640" height="50" fill="#0D111A" />
        </svg>
      )}

      {theme === 'mc-beta' && (
        <svg viewBox="0 0 640 400" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <rect width="640" height="400" fill="#0B111E" />
          <g stroke="#334155" strokeOpacity="0.45" strokeWidth="1.5">
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={`bv-${i}`} x1={i * 44} y1="0" x2={i * 44} y2="400" />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={`bh-${i}`} x1="0" y1={i * 44} x2="640" y2={i * 44} />
            ))}
          </g>
          {/* Crafting Table 3x3 Voxel Grid */}
          <g transform="translate(184, 72)">
            <rect x="0" y="0" width="272" height="256" rx="12" fill="#111827" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="2" />
            {[0, 1, 2].map((row) =>
              [0, 1, 2].map((col) => {
                const isCrystal = (row === 0 && col === 1) || (row === 1 && col === 1);
                const isAccent = row === 1 && (col === 0 || col === 2);
                const isHandle = row === 2 && col === 1;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={32 + col * 72}
                    y={24 + row * 72}
                    width="60"
                    height="60"
                    rx="6"
                    fill={
                      isCrystal
                        ? '#0EA5E9'
                        : isAccent
                          ? '#D946EF'
                          : isHandle
                            ? '#F59E0B'
                            : '#1E293B'
                    }
                    fillOpacity={isCrystal || isAccent || isHandle ? 0.78 : 0.8}
                    stroke="#334155"
                    strokeWidth="2"
                  />
                );
              })
            )}
          </g>
        </svg>
      )}
    </div>
  );
}

export function MinecraftModBanner({
  slides,
  comments,
  likedCommentIds,
  currentProfile,
  onAddComment,
  onToggleLikeComment,
  onOpenManageBanner,
}: MinecraftModBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    if (slides.length <= 1 || isPaused || isHovered || detailsOpen) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [slides.length, isPaused, isHovered, detailsOpen]);

  useEffect(() => {
    if (!detailsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailsOpen]);

  if (!activeSlide) return null;

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function handleCtaClick(slide: BannerSlide) {
    if (slide.ctaAction === 'forum') {
      document.getElementById('forum')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (slide.ctaAction === 'videos') {
      document.getElementById('videos')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setDetailsOpen(true);
  }

  const modCommentCount = comments.filter(
    (c) => c.targetType === 'mod' && c.targetId === 'minecraft-mod-main'
  ).length;

  return (
    <section
      id="mod-minecraft"
      aria-label="Banner rotativo do Mod de Minecraft"
      className="py-10 lg:py-14 border-t border-slate-200 dark:border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Top Row: Clean Editorial Header + Manage Slides Link */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Em desenvolvimento no canal · Mod Oficial de Minecraft
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
              Acompanhe a criação do nosso mod
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenManageBanner}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Adicionar slide ao banner</span>
          </button>
        </div>

        {/* Main Rotating Banner Frame */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111520]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[420px]">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 order-2 lg:order-1">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    {activeSlide.kicker}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {String(safeIndex + 1).padStart(2, '0')} /{' '}
                    {String(slides.length).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12] [text-wrap:balance]">
                  {activeSlide.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  {activeSlide.description}
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  {activeSlide.versionLabel} · {modCommentCount} sugestões da comunidade
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleCtaClick(activeSlide)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{activeSlide.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {activeSlide.ctaAction !== 'mod-details' && (
                    <button
                      type="button"
                      onClick={() => setDetailsOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-white/5 dark:hover:bg-white/10 dark:text-slate-200 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Ver detalhes</span>
                    </button>
                  )}
                </div>

                {/* Controls Row: Slide Tabs + Prev/Next + Autoplay Pause */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-200 dark:border-white/10">
                  <div
                    className="flex items-center gap-1.5"
                    role="tablist"
                    aria-label="Slides do mod"
                  >
                    {slides.map((slide, idx) => {
                      const active = idx === safeIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`Slide ${idx + 1}: ${slide.title}`}
                          onClick={() => setActiveIndex(idx)}
                          className={`h-8 px-2.5 rounded-lg font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold'
                              : 'bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-white/5 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPaused((p) => !p)}
                      aria-label={
                        isPaused ? 'Retomar rotação automática' : 'Pausar rotação automática'
                      }
                      className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 dark:bg-[#090B10] dark:border-white/10 dark:hover:border-white/25 dark:text-slate-300 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {isPaused ? (
                        <Play className="w-3.5 h-3.5" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Slide anterior"
                      className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 dark:bg-[#090B10] dark:border-white/10 dark:hover:border-white/25 dark:text-slate-300 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Próximo slide"
                      className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 dark:bg-[#090B10] dark:border-white/10 dark:hover:border-white/25 dark:text-slate-300 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase Column */}
            <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-full order-1 lg:order-2 border-b lg:border-b-0 lg:border-l border-slate-200 dark:border-white/10 overflow-hidden">
              <VoxelModArtwork
                key={activeSlide.id}
                theme={activeSlide.theme}
                title={activeSlide.title}
                imageUrl={activeSlide.imageUrl}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 dark:from-[#111520]/85 via-transparent to-transparent lg:bg-gradient-to-r lg:from-black/15 dark:lg:from-[#111520]/55 lg:via-transparent lg:to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Mod Details & Community Feedback Modal */}
      {detailsOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 dark:bg-black/85 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={activeSlide.title}
        >
          <div className="min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-8">
            <div className="bg-white dark:bg-[#0E121B] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-white/10">
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  Devlog Oficial · {activeSlide.versionLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailsOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Fechar</span>
                </button>
              </div>

              <div className="aspect-[16/9] w-full relative overflow-hidden border-b border-slate-200 dark:border-white/10">
                <VoxelModArtwork
                  theme={activeSlide.theme}
                  title={activeSlide.title}
                  imageUrl={activeSlide.imageUrl}
                />
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{activeSlide.kicker}</p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
                    {activeSlide.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeSlide.description}
                  </p>
                </div>

                {activeSlide.highlights.length > 0 && (
                  <div className="bg-slate-50 dark:bg-[#111520] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      O que já está sendo construído
                    </h4>
                    <ul className="space-y-2.5">
                      {activeSlide.highlights.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                        >
                          <Check
                            className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <CommentSection
                  targetType="mod"
                  targetId="minecraft-mod-main"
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
      )}
    </section>
  );
}
