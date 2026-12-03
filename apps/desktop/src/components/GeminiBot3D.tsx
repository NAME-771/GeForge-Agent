import React, { useEffect, useRef, useState } from 'react';
import { drawPet3DFrame, type Pet3DFrameState } from './petEngine3d';

export type BotShape =
  | 'orb'
  | 'squircle'
  | 'pebble'
  | 'capsule'
  | 'gem'
  | 'crystal'
  | 'dome'
  | 'cloud'
  | 'clover'
  | 'star'
  | 'teardrop'
  | 'shield'
  | 'hexagon'
  | 'prism'
  | 'cat'
  | 'fox'
  | 'bunny'
  | 'owl'
  | 'alien'
  | 'robot'
  | 'crown'
  | 'spiral'
  | 'dragon'
  | 'ghost';

export type BotFinish =
  | 'kitsune_amber'
  | 'studio_obsidian'
  | 'titanium_slate'
  | 'ceramic_pearl'
  | 'cobalt_glass'
  | 'indigo_glass'
  | 'emerald_crystal'
  | 'bronze_satin'
  | 'gemini_rainbow'
  | 'aurora_borealis'
  | 'cyber_neon'
  | 'sunset_coral'
  | 'violet_nebula'
  | 'obsidian_prism'
  | 'sakura_rose'
  | 'gold_aurelia';

export type BotMood =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'working'
  | 'happy'
  | 'waiting'
  | 'error'
  | 'sleeping';

export const BOT_MOODS: readonly BotMood[] = [
  'idle',
  'listening',
  'thinking',
  'working',
  'happy',
  'waiting',
  'error',
  'sleeping',
] as const;

export interface BotAvatarConfig {
  shape: BotShape;
  finish: BotFinish;
}

export const BOT_SHAPES: { id: BotShape; label: string; path: string }[] = [
  {
    id: 'fox',
    label: 'Kitsune',
    path: 'M24 17 Q31 15 44 26 L76 26 Q89 15 96 17 L99 49 C100 71 81 89 60 98 C39 89 20 71 21 49 Z',
  },
  {
    id: 'orb',
    label: 'GeForge Orb',
    path: 'M60 17 A39 39 0 1 0 60 95 A39 39 0 1 0 60 17 Z',
  },
  {
    id: 'squircle',
    label: 'Squircle',
    path: 'M60 17 C86 17 99 30 99 56 C99 82 86 95 60 95 C34 95 21 82 21 56 C21 30 34 17 60 17 Z',
  },
  {
    id: 'pebble',
    label: 'Pebble',
    path: 'M60 21 C85 21 102 35 101 56 C100 78 84 91 60 91 C36 91 19 78 19 56 C19 35 35 21 60 21 Z',
  },
  {
    id: 'capsule',
    label: 'Capsule',
    path: 'M60 13 C79 13 94 28 94 47 L94 65 C94 84 79 99 60 99 C41 99 26 84 26 65 L26 47 C26 28 41 13 60 13 Z',
  },
  {
    id: 'gem',
    label: 'Gem',
    path: 'M56 15 Q60 13 64 15 L94 31 Q99 34 99 40 L99 69 Q99 75 94 78 L64 96 Q60 99 56 96 L26 78 Q21 75 21 69 L21 40 Q21 34 26 31 Z',
  },
  {
    id: 'crystal',
    label: 'Crystal',
    path: 'M60 13 L95 33 L95 78 L60 99 L25 78 L25 33 Z',
  },
  {
    id: 'dome',
    label: 'Dome',
    path: 'M21 65 C21 33 36 16 60 16 C84 16 99 33 99 65 L99 77 C99 88 90 95 78 95 L42 95 C30 95 21 88 21 77 Z',
  },
  {
    id: 'cloud',
    label: 'Cloud',
    path: 'M42 26 C52 15 70 15 80 26 C94 26 104 37 104 51 C104 61 98 69 98 72 C100 84 90 92 78 92 L42 92 C30 92 20 84 22 72 C22 69 16 61 16 51 C16 37 26 26 42 26 Z',
  },
  {
    id: 'clover',
    label: 'Clover',
    path: 'M60 22 C73 11 91 17 91 34 C106 38 108 58 95 66 C100 82 86 97 70 90 C65 99 55 99 50 90 C34 97 20 82 25 66 C12 58 14 38 29 34 C29 17 47 11 60 22 Z',
  },
  {
    id: 'star',
    label: 'Spark',
    path: 'M60 13 C68 33 78 44 103 56 C78 68 68 79 60 99 C52 79 42 68 17 56 C42 44 52 33 60 13 Z',
  },
  {
    id: 'teardrop',
    label: 'Droplet',
    path: 'M60 14 C75 31 98 48 98 68 C98 86 81 97 60 97 C39 97 22 86 22 68 C22 48 45 31 60 14 Z',
  },
  {
    id: 'shield',
    label: 'Shield',
    path: 'M24 28 C24 22 29 18 36 18 L84 18 C91 18 96 22 96 28 L96 54 C96 76 79 91 60 98 C41 91 24 76 24 54 Z',
  },
  {
    id: 'hexagon',
    label: 'Hexagon',
    path: 'M36 19 L84 19 L104 56 L84 93 L36 93 L16 56 Z',
  },
  {
    id: 'prism',
    label: 'Prism',
    path: 'M60 14 L98 45 L84 95 L36 95 L22 45 Z',
  },
  {
    id: 'cat',
    label: 'Cyber Cat',
    path: 'M28 20 Q32 14 40 24 C46 21 74 21 80 24 Q88 14 92 20 L95 45 C101 58 98 83 84 91 C71 97 49 97 36 91 C22 83 19 58 25 45 Z',
  },
  {
    id: 'bunny',
    label: 'Astro Bunny',
    path: 'M42 10 C50 10 53 22 53 28 L67 28 C67 22 70 10 78 10 C86 10 88 26 84 36 C96 44 100 62 96 77 C91 91 77 97 60 97 C43 97 29 91 24 77 C20 62 24 44 36 36 C32 26 34 10 42 10 Z',
  },
  {
    id: 'owl',
    label: 'Aether Owl',
    path: 'M26 24 Q33 17 44 25 C51 22 69 22 76 25 Q87 17 94 24 C101 39 102 68 92 84 C82 95 70 97 60 97 C50 97 38 95 28 84 C18 68 19 39 26 24 Z',
  },
  {
    id: 'dragon',
    label: 'Plasma Dragon',
    path: 'M24 18 L40 28 L80 28 L96 18 L100 54 C100 76 82 94 60 97 C38 94 20 76 20 54 Z',
  },
  {
    id: 'ghost',
    label: 'Void Wisp',
    path: 'M60 16 C82 16 96 34 96 58 L96 90 L78 82 L60 94 L42 82 L24 90 L24 58 C24 34 38 16 60 16 Z',
  },
  {
    id: 'alien',
    label: 'Nova Alien',
    path: 'M60 15 C84 15 101 31 101 52 C101 74 80 97 60 97 C40 97 19 74 19 52 C19 31 36 15 60 15 Z',
  },
  {
    id: 'robot',
    label: 'Chibi Bot',
    path: 'M34 22 L86 22 Q98 22 98 34 L98 78 Q98 92 84 92 L36 92 Q22 92 22 78 L22 34 Q22 22 34 22 Z',
  },
  {
    id: 'crown',
    label: 'Apex Crown',
    path: 'M22 32 L38 45 L60 19 L82 45 L98 32 L98 76 Q98 93 80 93 L40 93 Q22 93 22 76 Z',
  },
  {
    id: 'spiral',
    label: 'Orbit',
    path: 'M60 16 C83 14 100 32 100 54 C100 78 82 96 58 96 C34 96 18 80 18 57 C18 35 37 18 60 16 Z',
  },
];

interface FinishPalette {
  id: BotFinish;
  label: string;
  swatch: string;
  top: string;
  mid?: string;
  bottom: string;
  rim: string;
  visorFill: string;
  visorStroke: string;
  eyeColor: string;
  catchlight: string;
  animated?: boolean;
  cycleHues?: [string, string, string];
}

export const BOT_FINISHES: FinishPalette[] = [
  {
    id: 'kitsune_amber',
    label: 'Kitsune Amber',
    swatch: 'linear-gradient(135deg, #FED7AA, #F97316 52%, #9A3412)',
    top: '#FED7AA',
    mid: '#F97316',
    bottom: '#9A3412',
    rim: 'rgba(255, 237, 213, 0.62)',
    visorFill: 'rgba(38, 14, 6, 0.44)',
    visorStroke: 'rgba(254, 215, 170, 0.28)',
    eyeColor: '#FFF7ED',
    catchlight: '#FFFFFF',
  },
  {
    id: 'gemini_rainbow',
    label: 'Rainbow',
    swatch: 'linear-gradient(135deg, #3B82F6, #A855F7 48%, #EC4899 78%, #10B981)',
    top: '#3B82F6',
    mid: '#A855F7',
    bottom: '#EC4899',
    rim: 'rgba(255, 255, 255, 0.55)',
    visorFill: 'rgba(11, 13, 22, 0.44)',
    visorStroke: 'rgba(255, 255, 255, 0.28)',
    eyeColor: '#FFFFFF',
    catchlight: 'rgba(186, 230, 253, 0.85)',
    animated: true,
    cycleHues: ['#3B82F6', '#A855F7', '#EC4899'],
  },
  {
    id: 'aurora_borealis',
    label: 'Aurora',
    swatch: 'linear-gradient(135deg, #06B6D4, #10B981 52%, #6366F1)',
    top: '#06B6D4',
    mid: '#10B981',
    bottom: '#4F46E5',
    rim: 'rgba(167, 243, 208, 0.5)',
    visorFill: 'rgba(6, 22, 28, 0.44)',
    visorStroke: 'rgba(103, 232, 249, 0.25)',
    eyeColor: '#ECFDF5',
    catchlight: 'rgba(103, 232, 249, 0.8)',
    animated: true,
    cycleHues: ['#06B6D4', '#10B981', '#6366F1'],
  },
  {
    id: 'cyber_neon',
    label: 'Cyber Neon',
    swatch: 'linear-gradient(135deg, #00F0FF, #7C3AED 55%, #F43F5E)',
    top: '#00D9F5',
    mid: '#6D28D9',
    bottom: '#E11D48',
    rim: 'rgba(0, 240, 255, 0.55)',
    visorFill: 'rgba(8, 10, 20, 0.56)',
    visorStroke: 'rgba(0, 240, 255, 0.35)',
    eyeColor: '#67E8F9',
    catchlight: '#FFFFFF',
    animated: true,
    cycleHues: ['#00F0FF', '#8B5CF6', '#F43F5E'],
  },
  {
    id: 'sunset_coral',
    label: 'Sunset',
    swatch: 'linear-gradient(135deg, #F97316, #EC4899 55%, #7C3AED)',
    top: '#FB923C',
    mid: '#F43F5E',
    bottom: '#9333EA',
    rim: 'rgba(255, 228, 210, 0.48)',
    visorFill: 'rgba(28, 11, 20, 0.42)',
    visorStroke: 'rgba(255, 255, 255, 0.2)',
    eyeColor: '#FFF7ED',
    catchlight: 'rgba(254, 215, 170, 0.8)',
    animated: true,
    cycleHues: ['#F97316', '#EC4899', '#8B5CF6'],
  },
  {
    id: 'violet_nebula',
    label: 'Nebula',
    swatch: 'linear-gradient(135deg, #8B5CF6, #D946EF 55%, #3B82F6)',
    top: '#8B5CF6',
    mid: '#D946EF',
    bottom: '#3B82F6',
    rim: 'rgba(233, 213, 255, 0.48)',
    visorFill: 'rgba(18, 9, 34, 0.45)',
    visorStroke: 'rgba(216, 180, 254, 0.26)',
    eyeColor: '#FAF5FF',
    catchlight: 'rgba(240, 171, 252, 0.85)',
    animated: true,
    cycleHues: ['#8B5CF6', '#EC4899', '#38BDF8'],
  },
  {
    id: 'sakura_rose',
    label: 'Sakura',
    swatch: 'linear-gradient(135deg, #FDA4AF, #EC4899)',
    top: '#FBCFE8',
    mid: '#F472B6',
    bottom: '#DB2777',
    rim: 'rgba(255, 255, 255, 0.56)',
    visorFill: 'rgba(46, 12, 28, 0.36)',
    visorStroke: 'rgba(255, 255, 255, 0.25)',
    eyeColor: '#FFFFFF',
    catchlight: 'rgba(255, 241, 242, 0.85)',
  },
  {
    id: 'gold_aurelia',
    label: 'Solar Gold',
    swatch: 'linear-gradient(135deg, #FDE047, #F59E0B 55%, #B45309)',
    top: '#FDE047',
    mid: '#F59E0B',
    bottom: '#B45309',
    rim: 'rgba(254, 249, 195, 0.6)',
    visorFill: 'rgba(30, 20, 6, 0.46)',
    visorStroke: 'rgba(254, 240, 138, 0.28)',
    eyeColor: '#FEFCE8',
    catchlight: 'rgba(255, 255, 255, 0.8)',
  },
  {
    id: 'obsidian_prism',
    label: 'Prism',
    swatch: 'linear-gradient(135deg, #1E293B, #0F172A 55%, #38BDF8)',
    top: '#334155',
    mid: '#1E293B',
    bottom: '#0F172A',
    rim: 'rgba(56, 189, 248, 0.58)',
    visorFill: 'rgba(4, 8, 18, 0.62)',
    visorStroke: 'rgba(125, 211, 252, 0.32)',
    eyeColor: '#38BDF8',
    catchlight: '#FFFFFF',
    animated: true,
    cycleHues: ['#38BDF8', '#A78BFA', '#34D399'],
  },
  {
    id: 'cobalt_glass',
    label: 'Cobalt',
    swatch: 'linear-gradient(135deg, #3A72EB, #1B429E)',
    top: '#3B73EC',
    bottom: '#1A429D',
    rim: 'rgba(255, 255, 255, 0.28)',
    visorFill: 'rgba(10, 22, 54, 0.38)',
    visorStroke: 'rgba(255, 255, 255, 0.16)',
    eyeColor: '#FFFFFF',
    catchlight: 'rgba(255, 255, 255, 0.55)',
  },
  {
    id: 'indigo_glass',
    label: 'Indigo',
    swatch: 'linear-gradient(135deg, #625AE2, #38309A)',
    top: '#635BE3',
    bottom: '#372F98',
    rim: 'rgba(255, 255, 255, 0.26)',
    visorFill: 'rgba(17, 14, 48, 0.38)',
    visorStroke: 'rgba(255, 255, 255, 0.14)',
    eyeColor: '#FFFFFF',
    catchlight: 'rgba(255, 255, 255, 0.5)',
  },
  {
    id: 'emerald_crystal',
    label: 'Emerald',
    swatch: 'linear-gradient(135deg, #34D399, #065F46)',
    top: '#34D399',
    bottom: '#065F46',
    rim: 'rgba(255, 255, 255, 0.3)',
    visorFill: 'rgba(7, 30, 22, 0.38)',
    visorStroke: 'rgba(255, 255, 255, 0.15)',
    eyeColor: '#FFFFFF',
    catchlight: 'rgba(255, 255, 255, 0.55)',
  },
  {
    id: 'bronze_satin',
    label: 'Bronze',
    swatch: 'linear-gradient(135deg, #C07A4E, #7A4426)',
    top: '#C07A4E',
    bottom: '#794326',
    rim: 'rgba(255, 255, 255, 0.24)',
    visorFill: 'rgba(34, 18, 10, 0.38)',
    visorStroke: 'rgba(255, 255, 255, 0.13)',
    eyeColor: '#FFFFFF',
    catchlight: 'rgba(255, 255, 255, 0.48)',
  },
  {
    id: 'titanium_slate',
    label: 'Titanium',
    swatch: 'linear-gradient(135deg, #525969, #303542)',
    top: '#535B6B',
    bottom: '#2E3340',
    rim: 'rgba(255, 255, 255, 0.24)',
    visorFill: 'rgba(13, 15, 20, 0.42)',
    visorStroke: 'rgba(255, 255, 255, 0.1)',
    eyeColor: '#F5F5F7',
    catchlight: 'rgba(255, 255, 255, 0.48)',
  },
  {
    id: 'ceramic_pearl',
    label: 'Porcelain',
    swatch: 'linear-gradient(135deg, #F2F4F8, #D1D6E0)',
    top: '#F3F5F9',
    bottom: '#CFD5E0',
    rim: 'rgba(255, 255, 255, 0.72)',
    visorFill: 'rgba(22, 24, 30, 0.10)',
    visorStroke: 'rgba(22, 24, 30, 0.12)',
    eyeColor: '#15161A',
    catchlight: 'rgba(255, 255, 255, 0.65)',
  },
  {
    id: 'studio_obsidian',
    label: 'Graphite',
    swatch: 'linear-gradient(135deg, #2B2E38, #16181F)',
    top: '#2D303B',
    bottom: '#171920',
    rim: 'rgba(255, 255, 255, 0.18)',
    visorFill: 'rgba(8, 9, 13, 0.48)',
    visorStroke: 'rgba(255, 255, 255, 0.08)',
    eyeColor: '#F5F5F7',
    catchlight: 'rgba(255, 255, 255, 0.45)',
  },
];

export function normalizeBotFinish(raw?: string): BotFinish {
  if (!raw) return 'gemini_rainbow';
  if (BOT_FINISHES.some((f) => f.id === raw)) return raw as BotFinish;
  return 'studio_obsidian';
}

export function getDefaultAvatarForBot(botId: string, role?: string): BotAvatarConfig {
  if (botId === 'bot_koordinator' || role === 'coordinator') {
    return { shape: 'fox', finish: 'kitsune_amber' };
  }
  if (botId === 'bot_kitsune' || botId.includes('kitsune')) {
    return { shape: 'fox', finish: 'sunset_coral' };
  }
  if (botId === 'bot_dolphin' || botId.includes('dolphin') || role === 'researcher') {
    return { shape: 'orb', finish: 'cyber_neon' };
  }
  if (botId === 'bot_builder' || role === 'builder') {
    return { shape: 'robot', finish: 'titanium_slate' };
  }
  if (botId === 'bot_reviewer' || role === 'reviewer') {
    return { shape: 'shield', finish: 'cobalt_glass' };
  }
  if (botId === 'bot_tester' || role === 'tester') {
    return { shape: 'capsule', finish: 'emerald_crystal' };
  }
  if (botId === 'bot_release' || role === 'release') {
    return { shape: 'star', finish: 'ceramic_pearl' };
  }
  const safeId = String(botId || 'bot');
  let hash = 0;
  for (let i = 0; i < safeId.length; i++) {
    hash = (Math.imul(hash, 31) + safeId.charCodeAt(i)) >>> 0;
  }
  return {
    shape: BOT_SHAPES[hash % BOT_SHAPES.length].id,
    finish: BOT_FINISHES[(hash >>> 3) % BOT_FINISHES.length].id,
  };
}

export interface GeminiBot3DProps {
  shape?: BotShape;
  finish?: BotFinish | string;
  mood?: BotMood;
  size?: number;
  interactive?: boolean;
  turntable?: boolean;
  celebrating?: boolean;
  className?: string;
  label?: string;
  onClick?: () => void;
}

export const GeminiBot3D: React.FC<GeminiBot3DProps> = ({
  shape = 'fox',
  finish = 'kitsune_amber',
  mood = 'idle',
  size = 128,
  interactive = false,
  turntable = false,
  celebrating = false,
  className = '',
  label,
  onClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tapHappy, setTapHappy] = useState(false);
  const tapTimerRef = useRef<number | null>(null);

  const effectiveMood: BotMood = tapHappy ? 'happy' : mood;
  const resolvedFinish = normalizeBotFinish(finish);
  const palette = BOT_FINISHES.find((f) => f.id === resolvedFinish) || BOT_FINISHES[0];
  const shapeEntry = BOT_SHAPES.find((s) => s.id === shape) || BOT_SHAPES[0];

  const liveRef = useRef({
    shape: shapeEntry.id,
    palette,
    mood: effectiveMood,
    celebrating,
    turntable,
    targetYaw: -0.08,
    targetPitch: 0.05,
    curYaw: -0.08,
    curPitch: 0.05,
    squash: 0,
    squashVel: 0,
    jumpOffset: 0,
    jumpVel: 0,
    hovering: false,
    hoverScale: 1,
    visible: true,
    reducedMotion: false,
    lastHotMs: 0,
  });

  liveRef.current.shape = shapeEntry.id;
  liveRef.current.palette = palette;
  liveRef.current.mood = effectiveMood;
  liveRef.current.celebrating = celebrating;
  liveRef.current.turntable = turntable;

  useEffect(() => {
    const st = liveRef.current;
    if (celebrating) {
      st.squash = 0.24;
      st.squashVel = 1.6;
      st.jumpVel = -5.4;
      st.lastHotMs = performance.now();
    }
  }, [celebrating]);

  useEffect(() => {
    const syncReduced = () => {
      const domReduced = document.documentElement.getAttribute('data-reduced-motion') === 'true';
      const mqReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      liveRef.current.reducedMotion = domReduced || mqReduced;
    };
    syncReduced();
    const obs = new MutationObserver(syncReduced);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-reduced-motion'],
    });
    return () => {
      obs.disconnect();
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!interactive) return;
    const onMove = (e: PointerEvent) => {
      const c = canvasRef.current;
      if (!c) return;
      const rect = c.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width * 0.5)) / 240));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height * 0.5)) / 200));
      liveRef.current.targetYaw = nx * 0.44;
      liveRef.current.targetPitch = ny * 0.30;
      liveRef.current.lastHotMs = performance.now();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [interactive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.max(48, Math.round(size * dpr * 1.15));
    if (canvas.width !== px || canvas.height !== px) {
      canvas.width = px;
      canvas.height = px;
    }

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              liveRef.current.visible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 },
          )
        : null;
    io?.observe(canvas);

    let rafId = 0;
    const startMs = performance.now();
    let prevMs = startMs;
    let lastDrawMs = 0;

    const renderTick = (nowMs: number) => {
      rafId = requestAnimationFrame(renderTick);
      const st = liveRef.current;
      if (document.hidden || !st.visible) {
        lastDrawMs = nowMs;
        return;
      }

      const isHot =
        st.hovering ||
        st.celebrating ||
        Math.abs(st.squash) > 0.005 ||
        Math.abs(st.jumpOffset) > 0.25 ||
        nowMs - st.lastHotMs < 1100;
      const minFrameMs = st.reducedMotion ? 500 : isHot ? 22 : st.mood !== 'idle' ? 42 : 95;
      if (lastDrawMs > 0 && nowMs - lastDrawMs < minFrameMs) {
        return;
      }
      const dt = Math.min(0.1, Math.max(0.001, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      lastDrawMs = nowMs;

      const t = st.reducedMotion ? 0 : (nowMs - startMs) / 1000;

      // Spring dynamics
      st.squashVel += (-120 * st.squash - 11 * st.squashVel) * dt;
      st.squash += st.squashVel * dt;
      if (st.jumpOffset !== 0 || st.jumpVel !== 0) {
        st.jumpVel += 28 * dt;
        st.jumpOffset += st.jumpVel * dt * 12;
        if (st.jumpOffset >= 0) {
          st.jumpOffset = 0;
          st.jumpVel = 0;
          st.squash = Math.max(st.squash, 0.14);
        }
      }

      const idleOsc = st.turntable ? Math.sin(t * 1.4) * 0.45 : Math.sin(t * 0.9) * 0.14;
      const desiredYaw = st.targetYaw + idleOsc;
      const desiredPitch = st.targetPitch + (st.mood === 'thinking' ? -0.10 : 0);
      st.curYaw += (desiredYaw - st.curYaw) * Math.min(1, dt * 8.5);
      st.curPitch += (desiredPitch - st.curPitch) * Math.min(1, dt * 8.5);

      const targetScale = st.hovering ? 1.06 : 1.0;
      st.hoverScale += (targetScale - st.hoverScale) * Math.min(1, dt * 10);

      const blinkCycle = t % 4.3;
      const blink =
        st.mood === 'sleeping'
          ? 1
          : blinkCycle > 4.14
            ? Math.sin(((blinkCycle - 4.14) / 0.16) * Math.PI)
            : 0;

      const frameState: Pet3DFrameState = {
        shape: st.shape,
        palette: st.palette,
        mood: st.celebrating ? 'happy' : st.mood,
        time: t,
        yaw: st.curYaw,
        pitch: st.curPitch,
        roll: st.mood === 'thinking' ? 0.14 + Math.sin(t * 1.5) * 0.04 : Math.sin(t * 1.1) * 0.035,
        squash: st.squash,
        jumpOffset: st.jumpOffset,
        blink,
        hoverScale: st.hoverScale,
      };
      drawPet3DFrame(ctx, canvas.width, canvas.height, frameState);
    };

    rafId = requestAnimationFrame(renderTick);
    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
    };
  }, [size]);

  const triggerBounce = () => {
    const st = liveRef.current;
    if (!st.reducedMotion) {
      st.squash = 0.28;
      st.squashVel = 2.0;
      st.jumpVel = -4.8;
      st.lastHotMs = performance.now();
    }
    setTapHappy(true);
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    tapTimerRef.current = window.setTimeout(() => setTapHappy(false), 1100);
    onClick?.();
  };

  const canvasNode = (
    <canvas
      ref={canvasRef}
      data-testid="gemini-bot-3d"
      data-engine="canvas-3d"
      data-shape={shapeEntry.id}
      data-finish={resolvedFinish}
      data-mood={effectiveMood}
      data-celebrating={celebrating ? 'true' : 'false'}
      width={size}
      height={size}
      className={className}
      role={onClick ? undefined : 'img'}
      aria-label={onClick ? undefined : label || `GeForge 3D Pet (${shapeEntry.label})`}
      onPointerEnter={() => {
        liveRef.current.hovering = interactive || Boolean(onClick);
        liveRef.current.lastHotMs = performance.now();
      }}
      onPointerLeave={() => {
        liveRef.current.hovering = false;
        liveRef.current.targetYaw = -0.08;
        liveRef.current.targetPitch = 0.05;
      }}
      onClick={interactive && !onClick ? triggerBounce : undefined}
      style={{
        width: size,
        height: size,
        display: 'block',
        flexShrink: 0,
        background: 'transparent',
        userSelect: 'none',
        cursor: interactive || onClick ? 'pointer' : 'default',
      }}
    />
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={triggerBounce}
        aria-label={label || 'GeForge 3D companion'}
        style={{
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {canvasNode}
      </button>
    );
  }

  return canvasNode;
};

export const GeminiBotAvatar = GeminiBot3D;
