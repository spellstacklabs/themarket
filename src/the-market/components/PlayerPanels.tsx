import React from 'react';
import { BookOpen, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';

export const RulesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
    role="dialog"
    aria-modal="true"
    aria-label="How to Play"
  >
    <div className="market-panel rounded-2xl max-w-lg w-full max-h-[86vh] flex flex-col overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E5D4BC] bg-[#F7ECDA] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#1E6B42]" />
          <h2 className="font-display text-xl font-bold text-[#241710]">How to Play</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close rules"
          className="p-1.5 rounded-lg hover:bg-[#EBDCC3] text-[#4A3525] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-5 overflow-y-auto market-scroll space-y-3.5 text-sm text-[#3E2C1E] leading-relaxed">
        <p>
          <strong>Goal:</strong> Race around the 3D market board and finish with the{' '}
          <strong>most cash!</strong> No inventory to count — just roll, hop, and enjoy the
          good (and hilarious bad) surprises!
        </p>
        <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm">
          <li>
            <strong>Roll &amp; Move:</strong> Click the <strong>3D dice</strong> on the board,
            press <strong>Roll Dice</strong>, or hit <strong>Space</strong>!
          </li>
          <li>
            <strong>Green Spaces:</strong> Instant paydays, Customer Rush tips, Deliveries, and
            Lucky Finds!
          </li>
          <li>
            <strong>Cards (Farm Life &amp; Mayhem):</strong> Viral reels, barn goats, blue ribbons,
            storms, and silly skipped turns!
          </li>
          <li>
            <strong>Upgrades &amp; Perks:</strong> Upgrade your booth for extra +$20 / +$40 / +$60
            on every payday, or buy a Storm Shield, Tap-to-Pay, or Lucky Charm!
          </li>
          <li>
            <strong>Camera Controls:</strong> Drag to orbit, scroll to zoom, hover any 3D tile to
            preview it, and press <strong>H</strong> to hide the bottom bar for a full view.
          </li>
        </ul>
      </div>
    </div>
  </div>
);

interface SettingsModalProps {
  muted: boolean;
  volume: number;
  ambienceEnabled: boolean;
  onToggleMute: () => void;
  onChangeVolume: (v: number) => void;
  onToggleAmbience: () => void;
  onResetGame: () => void;
  onMainMenu: () => void;
  onExitToSite?: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  muted,
  volume,
  ambienceEnabled,
  onToggleMute,
  onChangeVolume,
  onToggleAmbience,
  onResetGame,
  onMainMenu,
  onExitToSite,
  onClose,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Game Settings"
  >
    <div className="market-panel rounded-2xl max-w-md w-full overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E5D4BC] bg-[#F7ECDA] flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-[#241710]">Settings</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="p-1.5 rounded-lg hover:bg-[#EBDCC3] text-[#4A3525] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-[#241710]">Sound Effects</span>
          <button
            type="button"
            onClick={onToggleMute}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              muted ? 'bg-[#EFE2CE] text-[#6E5641]' : 'bg-[#1E6B42] text-white'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muted ? 'Muted' : 'Sound On'}
          </button>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-xs text-[#6E5641]">
            <span>Master Volume</span>
            <span className="font-mono-num">{Math.round(volume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
            className="w-full accent-[#1E6B42] cursor-pointer"
          />
        </label>

        <div className="flex items-center justify-between pt-1">
          <div>
            <div className="text-sm font-semibold text-[#241710]">Market Ambience</div>
            <div className="text-xs text-[#7A624B]">Soft outdoor square breeze</div>
          </div>
          <button
            type="button"
            onClick={onToggleAmbience}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              ambienceEnabled ? 'bg-[#D97706] text-white' : 'bg-[#EFE2CE] text-[#6E5641]'
            }`}
          >
            {ambienceEnabled ? 'On' : 'Off'}
          </button>
        </div>

        <div className="pt-3 border-t border-[#E5D4BC] space-y-2">
          <button
            type="button"
            onClick={() => {
              onResetGame();
              onClose();
            }}
            className="w-full px-4 py-2.5 rounded-xl text-sm font-bold bg-[#FDECEA] text-[#B91C1C] border border-[#F3B8B2] hover:bg-[#FAD6D2] flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Restart Game
          </button>
          <button
            type="button"
            onClick={() => {
              onMainMenu();
              onClose();
            }}
            className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#EFE2CE] text-[#241710] hover:bg-[#E4D1B5] cursor-pointer"
          >
            Main Menu
          </button>
          {onExitToSite && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onExitToSite();
              }}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-[#5C4430] border border-[#DECBAE] hover:bg-[#F7ECDA] cursor-pointer"
            >
              Back to Website
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);
