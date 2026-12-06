import { useEffect, useState } from 'react';
import type { GameMeta } from '../utils/constants';
import GameCard from './GameCard';

interface GameGridProps {
  games: GameMeta[];
  favorites: string[];
  onOpen: (gameId: string) => void;
  onToggleFavorite: (gameId: string) => void;
  emptyTitle?: string;
  emptyHint?: string;
}

const PAGE_SIZE = 36;

export default function GameGrid({
  games,
  favorites,
  onOpen,
  onToggleFavorite,
  emptyTitle = '没有找到匹配的游戏',
  emptyHint = '换个关键词，或切换分类再试试',
}: GameGridProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [games]);

  if (games.length === 0) {
    return (
      <div
        className="w-full max-w-xl mx-auto rounded-3xl p-10 text-center backdrop-blur-xl"
        style={{ background: 'rgba(26, 26, 46, 0.7)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
      >
        <div className="text-5xl mb-4">🫧</div>
        <div className="text-lg font-bold mb-2" style={{ color: 'rgba(255,255,255,0.85)' }}>{emptyTitle}</div>
        <div className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>{emptyHint}</div>
      </div>
    );
  }

  const visibleGames = games.slice(0, visibleCount);

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 w-full">
        {visibleGames.map((game, index) => (
          <GameCard
            key={game.id}
            game={game}
            index={index}
            isFavorite={favorites.includes(game.id)}
            onOpen={onOpen}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>

      {visibleCount < games.length && (
        <div className="flex justify-center mt-6">
          <button
            type="button"
            onClick={() => setVisibleCount(count => count + PAGE_SIZE)}
            className="px-6 py-2.5 rounded-2xl text-sm font-semibold transition-colors"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.14)',
              color: 'rgba(255,255,255,0.75)',
            }}
          >
            加载更多（已显示 {visibleGames.length} / {games.length}）
          </button>
        </div>
      )}
    </div>
  );
}
