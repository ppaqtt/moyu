import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getAchievements } from '../utils/userData';

interface AchievementsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AchievementsModal({ open, onClose }: AchievementsModalProps) {
  const achievements = useMemo(() => (open ? getAchievements() : []), [open]);
  const unlockedCount = achievements.filter(item => item.unlocked).length;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{ background: 'rgba(5, 5, 15, 0.75)', backdropFilter: 'blur(8px)' }}
        >
          <motion.div
            className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-3xl p-6 md:p-8"
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={event => event.stopPropagation()}
            style={{
              background: 'linear-gradient(145deg, rgba(26, 26, 46, 0.98), rgba(15, 15, 26, 0.98))',
              border: '1px solid rgba(168, 85, 247, 0.35)',
              boxShadow: '0 24px 80px rgba(0, 0, 0, 0.6), 0 0 40px rgba(168, 85, 247, 0.15)',
            }}
            role="dialog"
            aria-modal="true"
            aria-label="成就"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-3xl font-black" style={{ color: '#ffffff' }}>
                  🏆 成就
                </h2>
                <p className="text-sm mt-1" style={{ color: 'rgba(255, 255, 255, 0.55)' }}>
                  已解锁 {unlockedCount} / {achievements.length}，所有进度都保存在本机
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-colors"
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: 'rgba(255, 255, 255, 0.75)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                }}
                aria-label="关闭"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {achievements.map((achievement, index) => {
                const progress = Math.min(100, Math.round((achievement.current / achievement.target) * 100));
                return (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="rounded-2xl p-4"
                    style={{
                      background: achievement.unlocked
                        ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.18), rgba(6, 182, 212, 0.12))'
                        : 'rgba(255, 255, 255, 0.04)',
                      border: `1px solid ${
                        achievement.unlocked ? 'rgba(168, 85, 247, 0.45)' : 'rgba(255, 255, 255, 0.08)'
                      }`,
                      opacity: achievement.unlocked ? 1 : 0.62,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                        style={{
                          background: achievement.unlocked ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.04)',
                          filter: achievement.unlocked ? 'none' : 'grayscale(1)',
                        }}
                      >
                        {achievement.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold truncate" style={{ color: '#ffffff' }}>
                            {achievement.name}
                          </h3>
                          {achievement.unlocked && (
                            <span className="text-xs shrink-0" style={{ color: '#22c55e' }}>
                              已解锁
                            </span>
                          )}
                        </div>
                        <p className="text-xs mt-0.5" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255, 255, 255, 0.08)' }}>
                        <motion.div
                          className="h-full rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.5, delay: 0.1 }}
                          style={{ background: 'linear-gradient(90deg, #a855f7, #06b6d4)' }}
                        />
                      </div>
                      <p className="text-[11px] mt-1 text-right" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                        {Math.min(achievement.current, achievement.target)} / {achievement.target}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
