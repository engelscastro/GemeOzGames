import { useState } from 'react';
import { ArtworkTheme } from '../types';
import { OFFICIAL_LOGO_URL } from '../data/seedData';

interface MediaArtworkProps {
  theme: ArtworkTheme;
  title: string;
  className?: string;
}

export function MediaArtwork({ theme, title, className = '' }: MediaArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (theme === 'official-banner' && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#0D111A] ${className}`}>
        <img
          src={OFFICIAL_LOGO_URL}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 ease-out"
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#0D111A] ${className}`} aria-label={title}>
      {theme === 'twins-duel' || (theme === 'official-banner' && imgFailed) ? (
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="duelBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#09152B" />
              <stop offset="50%" stopColor="#0D111A" />
              <stop offset="100%" stopColor="#260A2D" />
            </linearGradient>
            <linearGradient id="blueSlash" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="pinkSlash" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D946EF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#9333EA" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#duelBg)" />
          <polygon points="0,0 350,0 270,360 0,360" fill="url(#blueSlash)" />
          <polygon points="370,0 640,0 640,360 290,360" fill="url(#pinkSlash)" />
          <line x1="360" y1="0" x2="280" y2="360" stroke="#F8FAFC" strokeOpacity="0.16" strokeWidth="2" />
          <circle cx="170" cy="180" r="64" fill="none" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="2" />
          <circle cx="170" cy="180" r="36" fill="#0EA5E9" fillOpacity="0.16" />
          <circle cx="470" cy="180" r="64" fill="none" stroke="#E879F9" strokeOpacity="0.5" strokeWidth="2" />
          <circle cx="470" cy="180" r="36" fill="#D946EF" fillOpacity="0.16" />
          <path d="M294 128 L310 102 L320 120 L330 102 L346 128 Z" fill="#F59E0B" fillOpacity="0.85" />
          <text
            x="320"
            y="196"
            textAnchor="middle"
            fill="#F8FAFC"
            fontFamily="Outfit, sans-serif"
            fontSize="44"
            fontWeight="800"
            letterSpacing="4"
          >
            1V1
          </text>
        </svg>
      ) : null}

      {theme === 'coop-horror' ? (
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="beamL" cx="30%" cy="52%" r="45%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#07090F" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="beamR" cx="72%" cy="48%" r="42%">
              <stop offset="0%" stopColor="#E879F9" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#07090F" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#07090F" />
          <g stroke="#1E293B" strokeWidth="1.5" fill="none">
            <rect x="70" y="36" width="500" height="288" />
            <rect x="145" y="76" width="350" height="208" />
            <rect x="220" y="118" width="200" height="124" />
            <line x1="0" y1="0" x2="220" y2="118" />
            <line x1="640" y1="0" x2="420" y2="118" />
            <line x1="0" y1="360" x2="220" y2="242" />
            <line x1="640" y1="360" x2="420" y2="242" />
          </g>
          <rect width="640" height="360" fill="url(#beamL)" />
          <rect width="640" height="360" fill="url(#beamR)" />
          <rect x="292" y="156" width="56" height="86" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
          <circle cx="312" cy="184" r="3" fill="#38BDF8" />
          <circle cx="328" cy="184" r="3" fill="#E879F9" />
        </svg>
      ) : null}

      {theme === 'battle-arena' ? (
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="arenaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0B1324" />
              <stop offset="100%" stopColor="#161026" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#arenaBg)" />
          <g stroke="#38BDF8" strokeOpacity="0.16" strokeWidth="1">
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`v-${i}`} x1={i * 60} y1="0" x2={i * 60} y2="360" />
            ))}
            {Array.from({ length: 7 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 60} x2="640" y2={i * 60} />
            ))}
          </g>
          <polygon
            points="320,56 436,122 436,238 320,304 204,238 204,122"
            fill="#0EA5E9"
            fillOpacity="0.08"
            stroke="#38BDF8"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          <polygon
            points="320,98 398,142 398,218 320,262 242,218 242,142"
            fill="#D946EF"
            fillOpacity="0.12"
            stroke="#E879F9"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          <circle cx="320" cy="180" r="18" fill="none" stroke="#F8FAFC" strokeOpacity="0.7" strokeWidth="2" />
          <line x1="278" y1="180" x2="362" y2="180" stroke="#F8FAFC" strokeOpacity="0.45" strokeWidth="1.5" />
          <line x1="320" y1="138" x2="320" y2="222" stroke="#F8FAFC" strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>
      ) : null}

      {theme === 'setup-studio' ? (
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="studioBg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#09162B" />
              <stop offset="50%" stopColor="#0E131F" />
              <stop offset="100%" stopColor="#230C2A" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#studioBg)" />
          <rect x="86" y="106" width="206" height="122" rx="10" fill="#111827" stroke="#38BDF8" strokeWidth="2" />
          <rect x="100" y="120" width="178" height="94" rx="4" fill="#0EA5E9" fillOpacity="0.14" />
          <rect x="348" y="106" width="206" height="122" rx="10" fill="#111827" stroke="#E879F9" strokeWidth="2" />
          <rect x="362" y="120" width="178" height="94" rx="4" fill="#D946EF" fillOpacity="0.14" />
          <rect x="44" y="252" width="552" height="14" rx="4" fill="#1E293B" />
          <rect x="172" y="228" width="34" height="24" fill="#334155" />
          <rect x="434" y="228" width="34" height="24" fill="#334155" />
          <line x1="86" y1="74" x2="292" y2="74" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
          <line x1="348" y1="74" x2="554" y2="74" stroke="#E879F9" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : null}

      {theme === 'retro-speedrun' ? (
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <rect width="640" height="360" fill="#0A0F1D" />
          <g fill="#0EA5E9" fillOpacity="0.14">
            <rect x="48" y="224" width="110" height="24" />
            <rect x="192" y="182" width="110" height="24" />
            <rect x="336" y="140" width="110" height="24" />
            <rect x="480" y="98" width="112" height="24" fill="#D946EF" fillOpacity="0.28" />
          </g>
          <g stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="2" fill="none">
            <rect x="48" y="224" width="110" height="24" />
            <rect x="192" y="182" width="110" height="24" />
            <rect x="336" y="140" width="110" height="24" />
            <rect x="480" y="98" width="112" height="24" stroke="#E879F9" />
          </g>
          <path
            d="M100 210 Q 150 150 220 170 T 360 128 T 516 86"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
          <circle cx="536" cy="76" r="10" fill="#F59E0B" />
        </svg>
      ) : null}

      {theme === 'open-world' ? (
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="skyWorld" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D162B" />
              <stop offset="65%" stopColor="#1A1530" />
              <stop offset="100%" stopColor="#090B10" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#skyWorld)" />
          <circle cx="320" cy="134" r="56" fill="#090B10" stroke="#F59E0B" strokeWidth="3" />
          <circle cx="320" cy="134" r="74" fill="none" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="1.5" />
          <polygon points="0,360 150,192 290,360" fill="#111827" />
          <polygon points="180,360 360,168 540,360" fill="#172033" />
          <polygon points="390,360 530,214 640,320 640,360" fill="#0F172A" />
          <line x1="0" y1="296" x2="640" y2="296" stroke="#38BDF8" strokeOpacity="0.2" strokeWidth="1.5" />
        </svg>
      ) : null}

      {theme === 'championship' ? (
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="champBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0C172E" />
              <stop offset="55%" stopColor="#121422" />
              <stop offset="100%" stopColor="#26102C" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#champBg)" />
          <g stroke="#F8FAFC" strokeOpacity="0.16" strokeWidth="2" fill="none">
            <path d="M72 96 H156 V148 H228" />
            <path d="M72 200 H156 V148" />
            <path d="M568 96 H484 V148 H412" />
            <path d="M568 200 H484 V148" />
          </g>
          <path
            d="M274 102 H366 L354 174 C350 198 336 212 320 212 C304 212 290 198 286 174 Z"
            fill="#F59E0B"
            fillOpacity="0.22"
            stroke="#F59E0B"
            strokeWidth="2.5"
          />
          <rect x="308" y="212" width="24" height="34" fill="#F59E0B" fillOpacity="0.45" />
          <rect x="278" y="246" width="84" height="14" rx="4" fill="#F59E0B" fillOpacity="0.7" />
        </svg>
      ) : null}
    </div>
  );
}
