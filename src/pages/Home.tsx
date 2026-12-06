import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ParticleBg from '../components/ParticleBg';
import AchievementsModal from '../components/AchievementsModal';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { GAMES_LIST, NEON_COLORS, type GameMeta } from '../utils/constants';
import {
  FAVORITES_KEY,
  RECENT_KEY,
  getDailyGame,
  isDailyGamePlayed,
  type RecentGame,
} from '../utils/userData';

type SortMode = 'default' | 'difficulty' | 'name';

const DIFFICULTY_OPTIONS = [
  { id: 'easy', name: '简单', color: '#22c55e' },
  { id: 'medium', name: '中等', color: '#f59e0b' },
  { id: 'hard', name: '困难', color: '#ef4444' },
] as const;

const SORT_OPTIONS: Array<{ id: SortMode; name: string }> = [
  { id: 'default', name: '默认' },
  { id: 'difficulty', name: '难度' },
  { id: 'name', name: '名称' },
];

const DIFFICULTY_RANK: Record<string, number> = { easy: 0, medium: 1, hard: 2 };

const CATEGORY_INFO: Record<string, { name: string; icon: string; color: string }> = {
  'all': { name: '全部', icon: '🎮', color: '#a855f7' },
  'puzzle': { name: '益智解谜', icon: '🧩', color: '#06b6d4' },
  'arcade': { name: '街机经典', icon: '🕹️', color: '#22c55e' },
  'co-op': { name: '双人合作', icon: '👥', color: '#ec4899' },
  'shooting': { name: '飞行射击', icon: '🚀', color: '#ef4444' },
  'strategy': { name: '策略经营', icon: '💰', color: '#f59e0b' },
  'tower': { name: '塔防游戏', icon: '🏰', color: '#8b5cf6' },
  'idle': { name: '放置挂机', icon: '💤', color: '#10b981' },
  'board': { name: '桌游棋牌', icon: '♟️', color: '#3b82f6' },
  'card': { name: '卡牌游戏', icon: '🃏', color: '#06b6d4' },
  'fighting': { name: '格斗对战', icon: '👊', color: '#f97316' },
  'io': { name: 'IO竞技', icon: '🌐', color: '#84cc16' },
  'rhythm': { name: '音乐节奏', icon: '🎵', color: '#ec4899' },
  'music': { name: '音乐创作', icon: '🎹', color: '#6366f1' },
  'reaction': { name: '反应训练', icon: '🎯', color: '#f59e0b' },
  'math': { name: '数学挑战', icon: '➕', color: '#06b6d4' },
  'creative': { name: '创意工具', icon: '🎨', color: '#ec4899' },
  'match3': { name: '消除游戏', icon: '💎', color: '#a855f7' },
  'physics': { name: '物理模拟', icon: '⚙️', color: '#22c55e' },
  '养成': { name: '养成游戏', icon: '🐾', color: '#f472b6' },
  'sports': { name: '运动竞技', icon: '🏃', color: '#3b82f6' },
  'survival': { name: '生存冒险', icon: '🏆', color: '#f97316' },
  'parkour': { name: '跑酷闯关', icon: '🏃', color: '#06b6d4' },
  'word': { name: '文字词汇', icon: '🔤', color: '#8b5cf6' },
  'adventure': { name: '文字冒险', icon: '📖', color: '#f59e0b' },
  'ai': { name: 'AI对抗', icon: '🧠', color: '#06b6d4' },
  'coding': { name: '编程学习', icon: '💻', color: '#22c55e' },
  'maze': { name: '迷宫逃脱', icon: '🗺️', color: '#f97316' },
  'visual': { name: '视觉错觉', icon: '👁️', color: '#ec4899' },
  'retro': { name: '怀旧经典', icon: '🕹️', color: '#f59e0b' },
  'language': { name: '语言学习', icon: '🌍', color: '#3b82f6' },
  'holiday': { name: '节日主题', icon: '🎉', color: '#ef4444' },
  'simulation': { name: '模拟经营', icon: '🏭', color: '#84cc16' },
  'multiplayer': { name: '多人对战', icon: '🎮', color: '#a855f7' },
  'escape': { name: '密室逃脱', icon: '🚪', color: '#f97316' },
  'story': { name: '互动剧情', icon: '📖', color: '#ec4899' },
  'party': { name: '派对游戏', icon: '🎪', color: '#f59e0b' },
  'pixel': { name: '像素风格', icon: '👾', color: '#22c55e' },
  'aibattle': { name: 'AI合作对战', icon: '🤖', color: '#06b6d4' },
  'tech': { name: '科技未来', icon: '🔬', color: '#6366f1' },
  'life': { name: '生活实用', icon: '📋', color: '#10b981' },
  'social': { name: '社交休闲', icon: '👥', color: '#ec4899' },
  'education': { name: '教育科普', icon: '🧪', color: '#3b82f6' },
  'career': { name: '职业体验', icon: '👨‍🍳', color: '#f97316' },
  'animal': { name: '动物题材', icon: '🐕', color: '#f472b6' },
  'cooking': { name: '美食料理', icon: '🍔', color: '#ef4444' },
  'driving': { name: '交通驾驶', icon: '🚗', color: '#22c55e' },
  'craft': { name: '手工制作', icon: '🎨', color: '#ec4899' },
  'puzzle2': { name: '解谜游戏', icon: '🧩', color: '#a855f7' },
  '3d': { name: '3D视觉', icon: '🎡', color: '#06b6d4' },
};

const getAllCategories = () => {
  const categoryCounts: Record<string, number> = {};
  GAMES_LIST.forEach(game => {
    categoryCounts[game.category] = (categoryCounts[game.category] || 0) + 1;
  });
  
  return [{ id: 'all', ...CATEGORY_INFO['all'], count: GAMES_LIST.length }]
    .concat(
      Object.entries(categoryCounts)
        .map(([id, count]) => ({
          id,
          ...(CATEGORY_INFO[id] || { name: id, icon: '🎮', color: '#a855f7' }),
          count
        }))
        .sort((a, b) => b.count - a.count)
    );
};

const EMPTY_FAVORITES: string[] = [];
const EMPTY_RECENT: RecentGame[] = [];

export default function Home() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [difficulties, setDifficulties] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortMode>('default');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useLocalStorage<string[]>(FAVORITES_KEY, EMPTY_FAVORITES);
  const [recent] = useLocalStorage<RecentGame[]>(RECENT_KEY, EMPTY_RECENT);
  const [showAchievements, setShowAchievements] = useState(false);

  const categories = useMemo(() => getAllCategories(), []);
  const dailyGame = useMemo(() => getDailyGame(), []);
  const dailyPlayed = useMemo(() => isDailyGamePlayed(dailyGame.id), [dailyGame.id]);
  const recentGames = useMemo(
    () =>
      recent
        .map(item => GAMES_LIST.find(game => game.id === item.id))
        .filter((game): game is GameMeta => !!game)
        .slice(0, 6),
    [recent]
  );

  const filteredGames = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const list = GAMES_LIST.filter(game => {
      if (selectedCategory !== 'all' && game.category !== selectedCategory) return false;
      if (showFavoritesOnly && !favorites.includes(game.id)) return false;
      if (difficulties.length > 0 && !difficulties.includes(game.difficulty)) return false;
      if (!keyword) return true;
      const categoryName = CATEGORY_INFO[game.category]?.name || '';
      return `${game.name} ${game.description || ''} ${categoryName}`.toLowerCase().includes(keyword);
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    }
    if (sortBy === 'difficulty') {
      return [...list].sort(
        (a, b) => (DIFFICULTY_RANK[a.difficulty] ?? 99) - (DIFFICULTY_RANK[b.difficulty] ?? 99)
      );
    }
    return list;
  }, [selectedCategory, showFavoritesOnly, favorites, difficulties, query, sortBy]);

  const toggleDifficulty = (difficulty: string) => {
    setDifficulties(prev =>
      prev.includes(difficulty) ? prev.filter(item => item !== difficulty) : [...prev, difficulty]
    );
  };

  const toggleFavorite = (gameId: string) => {
    setFavorites(prev =>
      prev.includes(gameId) ? prev.filter(item => item !== gameId) : [...prev, gameId]
    );
  };

  const hasFilters =
    query.trim().length > 0 || difficulties.length > 0 || showFavoritesOnly || selectedCategory !== 'all';

  const resetFilters = () => {
    setQuery('');
    setDifficulties([]);
    setShowFavoritesOnly(false);
    setSelectedCategory('all');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <ParticleBg />

      <motion.div
        className="absolute top-6 right-6 z-20 flex gap-2"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
      >
        <motion.button
          onClick={() => setShowAchievements(true)}
          className="px-4 py-2.5 rounded-xl font-medium flex items-center gap-2"
          style={{
            background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.28), rgba(249, 115, 22, 0.24))',
            color: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid rgba(234, 179, 8, 0.35)',
            backdropFilter: 'blur(10px)'
          }}
          whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(234, 179, 8, 0.35)' }}
          whileTap={{ scale: 0.95 }}
        >
          🏆 成就
        </motion.button>
        <motion.button
          onClick={() => navigate('/updates')}
          className="px-4 py-2.5 rounded-xl font-medium flex items-center gap-2"
          style={{
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(6, 182, 212, 0.3))',
            color: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            backdropFilter: 'blur(10px)'
          }}
          whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(168, 85, 247, 0.4)' }}
          whileTap={{ scale: 0.95 }}
        >
          📝 更新日志
        </motion.button>
      </motion.div>

      <motion.div
        className="text-center mb-10 relative z-10"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <motion.div
          className="inline-flex items-center gap-3 px-6 py-2 rounded-full mb-4"
          style={{
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(6, 182, 212, 0.2))',
            border: '1px solid rgba(168, 85, 247, 0.3)'
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <span className="text-2xl">🎮</span>
          <span className="text-sm font-medium" style={{ color: NEON_COLORS.neonCyan }}>
            {GAMES_LIST.length}款精品游戏
          </span>
        </motion.div>

        <motion.h1
          className="text-6xl md:text-8xl font-black mb-4 tracking-tight"
          style={{
            fontFamily: "'Noto Sans SC', sans-serif",
            fontWeight: 900,
            background: `linear-gradient(135deg, ${NEON_COLORS.neonPink}, ${NEON_COLORS.neonCyan}, ${NEON_COLORS.neonPurple})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 40px rgba(255, 107, 157, 0.4))'
          }}
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
          }}
          transition={{ duration: 5, repeat: Infinity }}
        >
          摸鱼小游戏
        </motion.h1>

        <motion.p
          className="text-lg md:text-xl"
          style={{
            color: 'rgba(255, 255, 255, 0.7)',
            letterSpacing: '0.2em'
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          工作累了? 来放松一下 ✨
        </motion.p>
      </motion.div>

      <motion.div
        className="w-full max-w-5xl relative z-10 mb-7"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <motion.button
            onClick={() => navigate(`/game/${dailyGame.id}`)}
            className="text-left rounded-3xl p-5 relative overflow-hidden group"
            style={{
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.22), rgba(6, 182, 212, 0.12))',
              border: '1px solid rgba(168, 85, 247, 0.35)',
              backdropFilter: 'blur(12px)'
            }}
            whileHover={{ scale: 1.015, boxShadow: '0 0 30px rgba(168, 85, 247, 0.25)' }}
            whileTap={{ scale: 0.99 }}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0"
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)' }}>
                {dailyGame.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-semibold mb-1" style={{ color: NEON_COLORS.neonCyan }}>
                  <span>📅 每日一游</span>
                  {dailyPlayed && <span style={{ color: '#22c55e' }}>· 今日已完成</span>}
                </div>
                <h3 className="text-xl font-bold text-white truncate">{dailyGame.name}</h3>
                <p className="text-sm truncate" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  每天换一款，回访也有新鲜感
                </p>
              </div>
              <span className="text-2xl shrink-0 transition-transform duration-300 group-hover:translate-x-1">→</span>
            </div>
          </motion.button>

          <div
            className="rounded-3xl p-5"
            style={{
              background: 'linear-gradient(135deg, rgba(26, 26, 46, 0.85), rgba(15, 15, 26, 0.9))',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)'
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>
                🕘 最近玩过
              </span>
              <button
                onClick={() => setShowFavoritesOnly(prev => !prev)}
                className="text-xs px-2.5 py-1 rounded-lg transition-colors"
                style={{
                  background: showFavoritesOnly ? 'rgba(234, 179, 8, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: showFavoritesOnly ? '#fde047' : 'rgba(255,255,255,0.6)',
                  border: `1px solid ${showFavoritesOnly ? 'rgba(234,179,8,0.4)' : 'rgba(255,255,255,0.1)'}`
                }}
              >
                ⭐ 我的收藏 {favorites.length > 0 ? favorites.length : ''}
              </button>
            </div>
            {recentGames.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {recentGames.map(game => (
                  <button
                    key={game.id}
                    onClick={() => navigate(`/game/${game.id}`)}
                    className="px-3 py-1.5 rounded-xl text-sm flex items-center gap-1.5 transition-transform hover:-translate-y-0.5"
                    style={{
                      background: 'rgba(255,255,255,0.07)',
                      color: 'rgba(255,255,255,0.8)',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    <span>{game.icon}</span>
                    <span className="max-w-[7rem] truncate">{game.name}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
                玩过的游戏会出现在这里，最多保留 10 款。
              </p>
            )}
          </div>
        </div>

        <div
          className="rounded-3xl p-4 md:p-5"
          style={{
            background: 'linear-gradient(145deg, rgba(26, 26, 46, 0.9), rgba(15, 15, 26, 0.95))',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
            backdropFilter: 'blur(16px)'
          }}
        >
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base opacity-60">🔍</span>
              <input
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder={`搜索 ${GAMES_LIST.length} 款游戏…`}
                className="w-full py-3 pl-11 pr-10 rounded-xl text-sm outline-none"
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.12)'
                }}
                aria-label="搜索游戏"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-xs"
                  style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)' }}
                  aria-label="清空搜索"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span className="text-xs font-medium mr-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>难度</span>
            {DIFFICULTY_OPTIONS.map(option => {
              const active = difficulties.includes(option.id);
              return (
                <button
                  key={option.id}
                  onClick={() => toggleDifficulty(option.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: active ? `${option.color}30` : 'rgba(255,255,255,0.05)',
                    color: active ? option.color : 'rgba(255,255,255,0.6)',
                    border: `1px solid ${active ? `${option.color}80` : 'rgba(255,255,255,0.1)'}`
                  }}
                  aria-pressed={active}
                >
                  {option.name}
                </button>
              );
            })}

            <span className="w-px h-4 mx-1" style={{ background: 'rgba(255,255,255,0.12)' }} />

            <span className="text-xs font-medium mr-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>排序</span>
            {SORT_OPTIONS.map(option => {
              const active = sortBy === option.id;
              return (
                <button
                  key={option.id}
                  onClick={() => setSortBy(option.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: active ? 'rgba(6, 182, 212, 0.22)' : 'rgba(255,255,255,0.05)',
                    color: active ? NEON_COLORS.neonCyan : 'rgba(255,255,255,0.6)',
                    border: `1px solid ${active ? 'rgba(6, 182, 212, 0.5)' : 'rgba(255,255,255,0.1)'}`
                  }}
                  aria-pressed={active}
                >
                  {option.name}
                </button>
              );
            })}

            <button
              onClick={() => setShowFavoritesOnly(prev => !prev)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: showFavoritesOnly ? 'rgba(234, 179, 8, 0.2)' : 'rgba(255,255,255,0.05)',
                color: showFavoritesOnly ? '#fde047' : 'rgba(255,255,255,0.6)',
                border: `1px solid ${showFavoritesOnly ? 'rgba(234, 179, 8, 0.45)' : 'rgba(255,255,255,0.1)'}`
              }}
              aria-pressed={showFavoritesOnly}
            >
              ⭐ 只显示收藏
            </button>

            <span className="ml-auto text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
              共 {filteredGames.length} 款
            </span>
            {hasFilters && (
              <button
                onClick={resetFilters}
                className="text-xs px-3 py-1.5 rounded-lg"
                style={{ color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.12)' }}
              >
                重置
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <motion.div
        className="flex flex-wrap justify-center gap-2.5 mb-8 relative z-10 max-w-6xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {categories.map((cat, index) => (
          <motion.button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className="px-5 py-2.5 rounded-2xl font-semibold text-sm flex items-center gap-2 transition-all duration-300"
            style={{
              backgroundColor: selectedCategory === cat.id ? cat.color : 'rgba(255, 255, 255, 0.08)',
              color: selectedCategory === cat.id ? '#ffffff' : 'rgba(255, 255, 255, 0.7)',
              border: `2px solid ${selectedCategory === cat.id ? cat.color : 'transparent'}`,
              boxShadow: selectedCategory === cat.id ? `0 0 25px ${cat.color}50` : 'none',
              backdropFilter: 'blur(10px)'
            }}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index, 12) * 0.03 }}
          >
            <span className="text-lg">{cat.icon}</span>
            <span>{cat.name}</span>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{
              backgroundColor: selectedCategory === cat.id ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)'
            }}>
              {cat.count}
            </span>
          </motion.button>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-w-7xl relative z-10 px-4">
        {filteredGames.map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(index, 16) * 0.04, duration: 0.4 }}
          >
            <motion.div
              className="cursor-pointer group relative"
              whileHover={{ scale: 1.03, y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/game/${game.id}`)}
            >
              <div
                className="relative rounded-3xl p-5 overflow-hidden backdrop-blur-xl"
                style={{
                  background: 'linear-gradient(145deg, rgba(26, 26, 46, 0.9), rgba(15, 15, 26, 0.95))',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                }}
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: `radial-gradient(circle at 50% 0%, ${['#ff6b9d', '#00d2ff', '#a855f7', '#22c55e', '#f97316', '#eab308'][index % 6]}15, transparent 60%)`
                  }}
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl"
                      style={{
                        background: `linear-gradient(135deg, ${['#ff6b9d', '#00d2ff', '#a855f7', '#22c55e', '#f97316', '#eab308'][index % 6]}30`, border: `1px solid ${['#ff6b9d', '#00d2ff', '#a855f7', '#22c55e', '#f97316', '#eab308'][index % 6]}50`
                      }}
                    >
                      {game.icon}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={event => {
                          event.stopPropagation();
                          toggleFavorite(game.id);
                        }}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-base transition-transform hover:scale-110"
                        style={{
                          background: favorites.includes(game.id)
                            ? 'rgba(234, 179, 8, 0.2)'
                            : 'rgba(255, 255, 255, 0.06)',
                          border: `1px solid ${
                            favorites.includes(game.id) ? 'rgba(234, 179, 8, 0.5)' : 'rgba(255, 255, 255, 0.1)'
                          }`
                        }}
                        title={favorites.includes(game.id) ? '取消收藏' : '收藏'}
                        aria-label={favorites.includes(game.id) ? '取消收藏' : '收藏'}
                      >
                        {favorites.includes(game.id) ? '⭐' : '☆'}
                      </button>
                      <motion.div
                        className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{
                          background: `linear-gradient(135deg, ${['#ff6b9d', '#00d2ff', '#a855f7', '#22c55e', '#f97316', '#eab308'][index % 6]}, ${['#ff6b9d', '#00d2ff', '#a855f7', '#22c55e', '#f97316', '#eab308'][index % 6]}80)`,
                          color: '#ffffff'
                        }}
                        whileHover={{ scale: 1.1 }}
                      >
                        开始
                      </motion.div>
                    </div>
                  </div>

                  <h3
                    className="text-xl font-bold mb-2"
                    style={{
                      fontFamily: "'Noto Sans SC', sans-serif",
                      background: `linear-gradient(135deg, #ffffff, #a0a0a0)`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}
                  >
                    {game.name}
                  </h3>

                  <p
                    className="text-sm mb-4 leading-relaxed"
                    style={{ color: 'rgba(255, 255, 255, 0.5)' }}
                  >
                    {game.description || `${CATEGORY_INFO[game.category]?.name || game.category}类游戏`}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {game.difficulty && (
                      <span
                        className="text-xs px-2.5 py-1 rounded-lg font-medium"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          color: 'rgba(255, 255, 255, 0.6)',
                          border: '1px solid rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        {game.difficulty === 'easy' ? '简单' : game.difficulty === 'medium' ? '中等' : '困难'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <motion.div
                className="absolute -inset-0.5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background: `linear-gradient(135deg, ${['#ff6b9d', '#00d2ff', '#a855f7', '#22c55e', '#f97316', '#eab308'][index % 6]}, ${['#a855f7', '#22c55e', '#f97316', '#eab308', '#ff6b9d', '#00d2ff'][index % 6]})`,
                  zIndex: -1,
                  filter: 'blur(20px)',
                  opacity: 0.4
                }}
              />
            </motion.div>
          </motion.div>
        ))}
        {filteredGames.length === 0 && (
          <div className="col-span-full text-center py-16 rounded-3xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.15)' }}>
            <div className="text-5xl mb-3">🫧</div>
            <p className="text-lg font-semibold mb-1">没有找到匹配的游戏</p>
            <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>
              换个关键词或放宽筛选条件试试
            </p>
            <button
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold"
              style={{
                background: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(6,182,212,0.3))',
                border: '1px solid rgba(168,85,247,0.4)',
                color: '#ffffff'
              }}
            >
              重置筛选
            </button>
          </div>
        )}
      </div>

      <motion.footer
        className="mt-16 text-center relative z-10 w-full px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <div
          className="max-w-4xl mx-auto rounded-3xl p-8 backdrop-blur-xl"
          style={{
            background: 'linear-gradient(145deg, rgba(26, 26, 46, 0.8), rgba(15, 15, 26, 0.9))',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
          }}
        >
          <div className="footer-content">
            <motion.div
              className="footer-logo text-3xl font-black mb-4"
              style={{
                background: `linear-gradient(135deg, ${NEON_COLORS.neonPink}, ${NEON_COLORS.neonCyan}, ${NEON_COLORS.neonPurple})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 0 20px rgba(255, 107, 157, 0.3)'
              }}
            >
              摸鱼小游戏
            </motion.div>

            <p className="footer-desc text-lg mb-6" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              工作累了？来放松一下 ✨ 精选{GAMES_LIST.length}款小游戏，让你在工作间隙轻松摸鱼放松身心
            </p>

            <div className="social-links flex justify-center gap-4 mb-8">
              <a
                href="https://github.com/ppaqtt"
                className="social-icon w-12 h-12 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300"
                title="GitHub"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: 'rgba(255, 255, 255, 0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255, 107, 157, 0.3), rgba(6, 182, 212, 0.3))';
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 107, 157, 0.4)';
                  e.currentTarget.style.borderColor = 'rgba(255, 107, 157, 0.5)';
                  e.currentTarget.style.transform = 'scale(1.1) translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                  e.currentTarget.style.transform = 'scale(1) translateY(0)';
                }}
              >
                🐙
              </a>
              <a
                href="mailto:ppkjgzs@qq.com"
                className="social-icon w-12 h-12 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300"
                title="邮箱"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: 'rgba(255, 255, 255, 0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(6, 182, 212, 0.3), rgba(168, 85, 247, 0.3))';
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(6, 182, 212, 0.4)';
                  e.currentTarget.style.borderColor = 'rgba(6, 182, 212, 0.5)';
                  e.currentTarget.style.transform = 'scale(1.1) translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                  e.currentTarget.style.transform = 'scale(1) translateY(0)';
                }}
              >
                📧
              </a>
            </div>

            <div className="footer-bottom pt-6 border-t border-white/10">
              <div className="footer-links flex flex-wrap justify-center items-center gap-3 text-sm mb-3" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                <span>
                  由
                  <a
                    href="https://ppkjgzs.top"
                    className="footer-link mx-1 hover:opacity-100 transition-opacity"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: NEON_COLORS.neonCyan }}
                  >
                    平平的小破站
                  </a>
                  制作
                </span>
                <span className="divider" style={{ color: 'rgba(255, 255, 255, 0.3)' }}>|</span>
                <span>
                  使用
                  <span className="tech mx-1" style={{ color: NEON_COLORS.neonPink }}>React</span>
                  ,
                  <span className="tech mx-1" style={{ color: NEON_COLORS.neonPink }}>TypeScript</span>
                  和
                  <span className="tech mx-1" style={{ color: NEON_COLORS.neonCyan }}>Vite</span>
                  构建
                </span>
              </div>
              <p className="text-sm mb-2" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                © 2025 摸鱼小游戏 版权所有
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-xs">
                <a
                  href="https://beian.miit.gov.cn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icp-record hover:opacity-100 transition-opacity"
                  style={{ color: 'rgba(255, 255, 255, 0.5)' }}
                >
                  浙ICP备2025194709号-2
                </a>
                <a
                  href="https://beian.mps.gov.cn/#/query/webSearch?code=13020202000680"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icp-record hover:opacity-100 transition-opacity"
                  style={{ color: 'rgba(255, 255, 255, 0.5)' }}
                >
                  冀公网安备13020202000680号
                </a>
              </div>
            </div>
          </div>
        </div>
      </motion.footer>

      <AchievementsModal open={showAchievements} onClose={() => setShowAchievements(false)} />
    </div>
  );
}
