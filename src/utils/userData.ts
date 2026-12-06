import { GAMES_LIST, type GameMeta } from './constants';

export const FAVORITES_KEY = 'moyu_favorites';
export const RECENT_KEY = 'moyu_recent';
export const PLAY_STATS_KEY = 'moyu_play_stats';

const MAX_RECENT = 10;

export interface RecentGame {
  id: string;
  playedAt: string;
}

export interface GameStat {
  plays: number;
  lastPlayed: string;
  category: string;
}

export type GameStats = Record<string, GameStat>;

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  current: number;
  target: number;
  unlocked: boolean;
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage 不可用时静默降级，不影响游戏本身
  }
}

export function getFavorites(): string[] {
  const value = readStorage<unknown>(FAVORITES_KEY, []);
  return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
}

export function getRecentGames(): RecentGame[] {
  const value = readStorage<unknown>(RECENT_KEY, []);
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is RecentGame =>
      !!item && typeof item === 'object' && typeof (item as RecentGame).id === 'string'
  );
}

export function getGameStats(): GameStats {
  const value = readStorage<unknown>(PLAY_STATS_KEY, {});
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as GameStats;
}

export function getHighScore(gameId: string): number {
  if (typeof window === 'undefined') return 0;
  const score = Number.parseInt(window.localStorage.getItem(`game_highscore_${gameId}`) || '0', 10);
  return Number.isFinite(score) ? score : 0;
}

let lastVisit = { id: '', timestamp: 0 };

export function recordGameVisit(gameId: string, category: string) {
  const now = Date.now();
  // React StrictMode 会在开发环境重复执行 effect，这里避免把一次进入记成两次
  if (lastVisit.id === gameId && now - lastVisit.timestamp < 1000) return;
  lastVisit = { id: gameId, timestamp: now };

  const stats = getGameStats();
  const previous = stats[gameId];
  const playedAt = new Date(now).toISOString();
  stats[gameId] = {
    plays: (previous?.plays || 0) + 1,
    lastPlayed: playedAt,
    category,
  };
  writeStorage(PLAY_STATS_KEY, stats);

  const recent = getRecentGames().filter(item => item.id !== gameId);
  recent.unshift({ id: gameId, playedAt });
  writeStorage(RECENT_KEY, recent.slice(0, MAX_RECENT));
}

export function recordHighScore(gameId: string, score: number) {
  if (!Number.isFinite(score)) return;
  const current = getHighScore(gameId);
  if (score > current) {
    try {
      window.localStorage.setItem(`game_highscore_${gameId}`, String(score));
    } catch {
      // 忽略存储失败
    }
  }
}

export function getTodayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getDailyGame(date = new Date()): GameMeta {
  const index = hashString(getTodayKey(date)) % GAMES_LIST.length;
  return GAMES_LIST[index];
}

export function isDailyGamePlayed(gameId: string, date = new Date()): boolean {
  const stat = getGameStats()[gameId];
  return !!stat && stat.lastPlayed.slice(0, 10) === getTodayKey(date);
}

export function getAchievements(): Achievement[] {
  const stats = getGameStats();
  const entries = Object.entries(stats);
  const totalPlays = entries.reduce((sum, [, stat]) => sum + (stat.plays || 0), 0);
  const distinctGames = entries.length;
  const categories = new Set(entries.map(([, stat]) => stat.category).filter(Boolean));
  const favorites = getFavorites();
  const maxScore = GAMES_LIST.reduce((best, game) => Math.max(best, getHighScore(game.id)), 0);
  const dailyGame = getDailyGame();

  const definitions: Array<Omit<Achievement, 'unlocked'>> = [
    {
      id: 'first-play',
      name: '摸鱼新手',
      description: '开始第一款游戏',
      icon: '🐟',
      current: totalPlays,
      target: 1,
    },
    {
      id: 'plays-10',
      name: '摸鱼常客',
      description: '累计游玩 10 次',
      icon: '⚡',
      current: totalPlays,
      target: 10,
    },
    {
      id: 'plays-50',
      name: '摸鱼达人',
      description: '累计游玩 50 次',
      icon: '🔥',
      current: totalPlays,
      target: 50,
    },
    {
      id: 'plays-200',
      name: '摸鱼大师',
      description: '累计游玩 200 次',
      icon: '🏆',
      current: totalPlays,
      target: 200,
    },
    {
      id: 'explore-5',
      name: '游戏探索者',
      description: '玩过 5 款不同游戏',
      icon: '🧭',
      current: distinctGames,
      target: 5,
    },
    {
      id: 'explore-20',
      name: '博览群游',
      description: '玩过 20 款不同游戏',
      icon: '🗺️',
      current: distinctGames,
      target: 20,
    },
    {
      id: 'category-5',
      name: '多面手',
      description: '玩过 5 个不同分类',
      icon: '🎨',
      current: categories.size,
      target: 5,
    },
    {
      id: 'category-15',
      name: '博学多才',
      description: '玩过 15 个不同分类',
      icon: '🧠',
      current: categories.size,
      target: 15,
    },
    {
      id: 'score-100',
      name: '小有成就',
      description: '任意游戏最高分达到 100',
      icon: '🥉',
      current: maxScore,
      target: 100,
    },
    {
      id: 'score-500',
      name: '高分猎人',
      description: '任意游戏最高分达到 500',
      icon: '🥈',
      current: maxScore,
      target: 500,
    },
    {
      id: 'score-2000',
      name: '分数传说',
      description: '任意游戏最高分达到 2000',
      icon: '🥇',
      current: maxScore,
      target: 2000,
    },
    {
      id: 'favorite-5',
      name: '收藏夹守护者',
      description: '收藏 5 款游戏',
      icon: '⭐',
      current: favorites.length,
      target: 5,
    },
    {
      id: 'daily-today',
      name: '今日有缘',
      description: '完成今天的每日一游',
      icon: '📅',
      current: isDailyGamePlayed(dailyGame.id) ? 1 : 0,
      target: 1,
    },
  ];

  return definitions.map(definition => ({
    ...definition,
    unlocked: definition.current >= definition.target,
  }));
}
