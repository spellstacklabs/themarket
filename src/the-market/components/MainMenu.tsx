import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Box,
  Play,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { PLAYER_COLORS, TOKEN_OPTIONS } from '../data/catalog';
import { AIDifficulty, GameConfig, GameModeId, TokenId } from '../types/game';
import { TokenArt } from './TokenArt';

interface MainMenuProps {
  hasSavedGame: boolean;
  onStartGame: (config: GameConfig) => void;
  onResumeGame: () => void;
  onOpenRules: () => void;
  onOpen3DGallery?: () => void;
  onExitToSite?: () => void;
}

interface SetupPlayer {
  name: string;
  isAI: boolean;
  aiDifficulty: AIDifficulty;
  token: TokenId;
  color: string;
}

const DEFAULT_PLAYERS: SetupPlayer[] = [
  { name: 'Jessica', isAI: false, aiDifficulty: 'medium', token: 'honey_jar', color: PLAYER_COLORS[0].hex },
  { name: 'Sunny', isAI: true, aiDifficulty: 'medium', token: 'bumblebee', color: PLAYER_COLORS[1].hex },
  { name: 'Barnaby', isAI: true, aiDifficulty: 'easy', token: 'red_tractor', color: PLAYER_COLORS[2].hex },
  { name: 'Clover', isAI: true, aiDifficulty: 'hard', token: 'sunflower', color: PLAYER_COLORS[3].hex },
];

export const MainMenu: React.FC<MainMenuProps> = ({
  hasSavedGame,
  onStartGame,
  onResumeGame,
  onOpenRules,
  onOpen3DGallery,
  onExitToSite,
}) => {
  const [mode, setMode] = useState<GameModeId>('quick');
  const [customLaps, setCustomLaps] = useState<number>(3);
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [players, setPlayers] = useState<SetupPlayer[]>(DEFAULT_PLAYERS);

  const targetLaps =
    mode === 'quick' ? 2 : mode === 'classic' ? 3 : mode === 'long' ? 5 : customLaps;

  const updatePlayer = (idx: number, patch: Partial<SetupPlayer>) => {
    setPlayers((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const handleStart = () => {
    onStartGame({
      mode,
      targetLaps,
      startingCash: 200,
      players: players.slice(0, playerCount).map((p, i) => ({
        ...p,
        name: p.name.trim() || `Player ${i + 1}`,
      })),
    });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 pointer-events-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-auto w-full max-w-lg max-h-[92vh] overflow-y-auto market-scroll rounded-3xl border border-[#DFCBB0] shadow-2xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: 'rgba(255, 251, 242, 0.95)' }}
      >
        {/* Title Header */}
        <div className="text-center space-y-1">
          <div className="text-xs font-bold tracking-wider uppercase text-[#B45309] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            3D Tabletop Edition
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#241710] tracking-tight leading-none">
            The Market
          </h1>
          <p className="text-sm font-medium text-[#5C4430]">
            by Jessica Farms — Roll, hop, laugh, &amp; finish with the most cash!
          </p>
        </div>

        {/* Game Length Presets */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[#6E5641]">Game Length</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'quick', label: 'Quick', sub: '2 Laps' },
                { id: 'classic', label: 'Classic', sub: '3 Laps' },
                { id: 'long', label: 'Long', sub: '5 Laps' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`py-2 px-3 rounded-xl border text-center transition-colors cursor-pointer ${
                  mode === opt.id
                    ? 'bg-[#1E6B42] border-[#1E6B42] text-white'
                    : 'bg-white border-[#DECBAE] text-[#3E2C1E] hover:bg-[#F7ECDA]'
                }`}
              >
                <div className="font-display font-bold text-sm leading-tight">{opt.label}</div>
                <div className="text-[11px] opacity-85">{opt.sub}</div>
              </button>
            ))}
          </div>
          {mode === 'custom' && (
            <input
              type="number"
              min={1}
              max={10}
              value={customLaps}
              onChange={(e) => setCustomLaps(Math.max(1, Math.min(10, Number(e.target.value) || 2)))}
              className="w-full px-3 py-1.5 rounded-lg border border-[#DECBAE] bg-white text-sm"
            />
          )}
        </div>

        {/* Player Count */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6E5641] inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Players
            </span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPlayerCount(n)}
                  className={`w-8 h-8 rounded-lg font-mono-num text-xs font-bold cursor-pointer ${
                    playerCount === n
                      ? 'bg-[#D97706] text-white'
                      : 'bg-white border border-[#DECBAE] text-[#4A3525] hover:bg-[#F7ECDA]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {players.slice(0, playerCount).map((p, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-[#E6D7C0]"
              >
                <button
                  type="button"
                  onClick={() => {
                    const curIdx = TOKEN_OPTIONS.findIndex((t) => t.id === p.token);
                    const nextToken = TOKEN_OPTIONS[(curIdx + 1) % TOKEN_OPTIONS.length].id;
                    updatePlayer(idx, { token: nextToken });
                  }}
                  title="Change 3D token"
                  className="shrink-0 hover:scale-105 transition-transform cursor-pointer"
                >
                  <TokenArt token={p.token} color={p.color} size={34} />
                </button>

                <input
                  type="text"
                  maxLength={14}
                  value={p.name}
                  onChange={(e) => updatePlayer(idx, { name: e.target.value })}
                  aria-label={`Player ${idx + 1} name`}
                  className="min-w-0 flex-1 bg-transparent font-semibold text-sm text-[#241710] outline-none border-b border-transparent focus:border-[#D97706]"
                />

                <button
                  type="button"
                  onClick={() => {
                    const ci = PLAYER_COLORS.findIndex((c) => c.hex === p.color);
                    updatePlayer(idx, { color: PLAYER_COLORS[(ci + 1) % PLAYER_COLORS.length].hex });
                  }}
                  title="Change color"
                  className="w-5 h-5 rounded-full border border-black/15 shrink-0 cursor-pointer"
                  style={{ backgroundColor: p.color }}
                />

                <button
                  type="button"
                  onClick={() => updatePlayer(idx, { isAI: !p.isAI })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer ${
                    p.isAI
                      ? 'bg-[#EFE2CE] text-[#5C4430]'
                      : 'bg-[#EEF7F1] text-[#1E6B42]'
                  }`}
                >
                  {p.isAI ? 'AI' : 'You'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Primary Play Action */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={handleStart}
            className="w-full py-3.5 rounded-2xl font-display font-extrabold text-lg bg-[#1E6B42] text-white hover:bg-[#175534] shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            Play The Market
          </button>

          {hasSavedGame && (
            <button
              type="button"
              onClick={onResumeGame}
              className="w-full py-2.5 rounded-xl font-bold text-sm bg-[#F7ECDA] border border-[#DFCBB0] text-[#241710] hover:bg-[#EEDEC2] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Resume Saved Game
            </button>
          )}
        </div>

        {/* Subtle Utility Row */}
        <div className="flex items-center justify-center gap-4 pt-1 text-xs font-semibold text-[#6E5641]">
          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex items-center gap-1 hover:text-[#241710] cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            How to Play
          </button>
          {onOpen3DGallery && (
            <button
              type="button"
              onClick={onOpen3DGallery}
              className="inline-flex items-center gap-1 hover:text-[#B45309] cursor-pointer"
            >
              <Box className="w-3.5 h-3.5" />
              3D Cards
            </button>
          )}
          {onExitToSite && (
            <button
              type="button"
              onClick={onExitToSite}
              className="hover:text-[#241710] cursor-pointer"
            >
              Exit
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
