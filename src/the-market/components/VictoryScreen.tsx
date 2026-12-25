import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Award, Home, RotateCcw, Trophy } from 'lucide-react';
import { BOOTH_LEVELS } from '../data/catalog';
import { computeFinalAwards, sortPlayersByRank } from '../engine/economy';
import { Player } from '../types/game';
import { TokenArt } from './TokenArt';

interface VictoryScreenProps {
  players: Player[];
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

const CONFETTI_COLORS = ['#F2B705', '#1E6B42', '#C73A2B', '#2563EB', '#7C3AED', '#F59E0B'];

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  players,
  onPlayAgain,
  onMainMenu,
}) => {
  const ranked = useMemo(() => sortPlayersByRank(players), [players]);
  const awards = useMemo(() => computeFinalAwards(players), [players]);
  const winner = ranked[0];

  const confetti = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        id: i,
        left: `${(i * 3.7 + 4) % 96}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: (i % 7) * 0.14,
        duration: 2.8 + (i % 5) * 0.45,
      })),
    []
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 overflow-hidden">
      {/* Gentle Celebration Confetti */}
      {confetti.map((c) => (
        <motion.span
          key={c.id}
          initial={{ y: -40, opacity: 1, rotate: 0 }}
          animate={{ y: '105vh', opacity: [1, 1, 0], rotate: 360 }}
          transition={{
            duration: c.duration,
            delay: c.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="pointer-events-none fixed top-0 w-2.5 h-3.5 rounded-sm"
          style={{ left: c.left, backgroundColor: c.color }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="market-panel relative z-10 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto market-scroll p-6 sm:p-7 space-y-5 text-center"
      >
        <div className="space-y-1.5">
          <div className="w-14 h-14 rounded-2xl bg-[#FDE68A] border border-[#E6B438] flex items-center justify-center mx-auto shadow-sm">
            <Trophy className="w-8 h-8 text-[#92400E]" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
            Market Closed · Most Cash Wins!
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#241710]">
            {winner?.name} Wins!
          </h1>
          <p className="font-mono-num text-2xl font-extrabold text-[#1E6B42]">
            ${winner?.cash} Total Cash
          </p>
        </div>

        {/* Standings */}
        <div className="space-y-2 text-left">
          {ranked.map((p, idx) => (
            <div
              key={p.id}
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border ${
                idx === 0
                  ? 'bg-[#FFF7E2] border-[#E6B438]'
                  : 'bg-white border-[#E6D7C0]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono-num font-bold text-sm text-[#7A624B] w-6">
                  #{idx + 1}
                </span>
                <TokenArt token={p.token} color={p.color} size={34} className="shrink-0" />
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm text-[#241710] truncate">
                    {p.name}
                  </div>
                  <div className="text-xs text-[#6E5641]">
                    Lv.{p.boothLevel} {BOOTH_LEVELS[p.boothLevel].name}
                  </div>
                </div>
              </div>
              <div className="font-mono-num font-extrabold text-lg text-[#1E6B42] shrink-0">
                ${p.cash}
              </div>
            </div>
          ))}
        </div>

        {/* Lighthearted Awards */}
        {awards.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
            {awards.map((a) => (
              <div
                key={a.title}
                className="rounded-xl bg-[#F8EFE0] border border-[#E3D1B6] px-3.5 py-2.5 flex items-start gap-2.5"
              >
                <Award className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#7A624B]">{a.title}</div>
                  <div className="font-display font-bold text-xs text-[#241710] truncate">
                    {a.playerName}
                  </div>
                  <div className="text-[11px] text-[#5C4430]">{a.detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onPlayAgain}
            className="px-6 py-3 rounded-xl font-display font-bold text-sm bg-[#1E6B42] text-white hover:bg-[#175534] inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="px-5 py-3 rounded-xl font-bold text-sm bg-[#EFE2CE] text-[#241710] hover:bg-[#E4D1B5] inline-flex items-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Main Menu
          </button>
        </div>
      </motion.div>
    </div>
  );
};
