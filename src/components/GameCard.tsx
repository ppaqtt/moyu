import { motion } from 'framer-motion';
import type { GameMeta } from '../utils/constants';
import { getCategoryName } from '../data/categories';

const ACCENTS = ['#ff6b9d', '#00d2ff', '#a855f7', '#22c55e', '#f97316', '#eab308'];

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

interface GameCardProps {
  game: GameMeta;
  index: number;
  isFavorite: boolean;
  onOpen: (gameId: string) => void;
  onToggleFavorite: (gameId: string) => void;
}

export default function GameCard({ game, index, isFavorite, onOpen, onToggleFavorite }: GameCardProps) {
  const accent = ACCENTS[index % ACCENTS.length];
  const categoryName = getCategoryName(game.category);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 11) * 0.025, duration: 0.24 }}
      className="h-full"
    >
      <motion.div
        className="cursor-pointer group relative h-full"
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onOpen(game.id)}
      >
        <div
          className="relative rounded-2xl p-3.5 md:p-4 overflow-hidden h-full transition-colors duration-300"
          style={{
            background: 'rgba(18, 18, 30, 0.78)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{ background: `radial-gradient(circle at 30% 0%, ${accent}1f, transparent 65%)` }}
          />
          <div
            className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}90, transparent)` }}
          />

          <div className="relative z-10 flex flex-col h-full">
            <div className="flex items-start justify-between mb-2.5">
              <div
                className="w-10 h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center text-xl md:text-2xl"
                style={{ background: `${accent}14`, border: `1px solid ${accent}30` }}
              >
                {game.icon}
              </div>
              <motion.button
                type="button"
                aria-label={isFavorite ? `取消收藏 ${game.name}` : `收藏 ${game.name}`}
                title={isFavorite ? '取消收藏' : '收藏'}
                className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-sm"
                style={{
                  background: isFavorite ? 'rgba(255, 215, 0, 0.14)' : 'rgba(255, 255, 255, 0.05)',
                  border: `1px solid ${isFavorite ? 'rgba(255, 215, 0, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
                  color: isFavorite ? '#ffd700' : 'rgba(255, 255, 255, 0.5)',
                }}
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.9 }}
                onClick={event => {
                  event.stopPropagation();
                  onToggleFavorite(game.id);
                }}
              >
                {isFavorite ? '★' : '☆'}
              </motion.button>
            </div>

            <h3 className="text-sm md:text-[15px] font-bold text-white truncate" title={game.name}>
              {game.name}
            </h3>

            <p className="text-[11px] leading-relaxed line-clamp-2 mt-1 mb-2.5 min-h-[2.1em]" style={{ color: 'rgba(255, 255, 255, 0.42)' }}>
              {game.description || `${categoryName}小游戏，点开即玩`}
            </p>

            <div className="mt-auto flex flex-wrap gap-1">
              <span
                className="text-[10px] px-2 py-0.5 rounded-md font-medium"
                style={{ backgroundColor: `${accent}1a`, color: accent, border: `1px solid ${accent}30` }}
              >
                {categoryName}
              </span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-md font-medium"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  color: 'rgba(255, 255, 255, 0.55)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                {DIFFICULTY_LABEL[game.difficulty] ?? game.difficulty}
              </span>
              {game.duration ? (
                <span
                  className="text-[10px] px-2 py-0.5 rounded-md font-medium"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    color: 'rgba(255, 255, 255, 0.55)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  {game.duration} 分钟
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
