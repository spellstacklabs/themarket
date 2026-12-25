import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  RotateCw,
  Sun,
  X,
} from 'lucide-react';
import { FARM_LIFE_EVENTS, MARKET_MAYHEM_EVENTS } from '../data/events';
import {
  CameraPreset,
  CardDiorama3D,
  LightingMood,
} from '../three/CardDiorama3D';
import {
  CARD_SCENE_CATALOG,
  CardSceneId,
  getCardSceneMeta,
  getSceneIdForEventCard,
} from '../three/dioramas';

interface CardGallery3DModalProps {
  initialSceneId?: CardSceneId;
  onClose: () => void;
}

const ALL_EVENT_CARDS = [...FARM_LIFE_EVENTS, ...MARKET_MAYHEM_EVENTS];

export const CardGallery3DModal: React.FC<CardGallery3DModalProps> = ({
  initialSceneId = 'honey_harvest',
  onClose,
}) => {
  const [sceneId, setSceneId] = useState<CardSceneId>(initialSceneId);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [lightingMood, setLightingMood] = useState<LightingMood>(
    initialSceneId === 'storm_weather' ? 'squall' : 'morning'
  );
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [controlsOpen, setControlsOpen] = useState<boolean>(true);
  const [cardSampleIndex, setCardSampleIndex] = useState<number>(0);

  const meta = useMemo(() => getCardSceneMeta(sceneId), [sceneId]);
  const sceneIndex = useMemo(
    () => CARD_SCENE_CATALOG.findIndex((s) => s.id === sceneId),
    [sceneId]
  );

  // Matching event cards from the 64-card deck that use this 3D diorama
  const matchingCards = useMemo(
    () => ALL_EVENT_CARDS.filter((card) => getSceneIdForEventCard(card) === sceneId),
    [sceneId]
  );
  const featuredCard = matchingCards[cardSampleIndex % Math.max(matchingCards.length, 1)];

  const selectScene = (nextId: CardSceneId) => {
    setSceneId(nextId);
    setCardSampleIndex(0);
    setLightingMood(
      nextId === 'storm_weather'
        ? 'squall'
        : nextId === 'market_trophy' || nextId === 'coffee_break'
        ? 'golden'
        : 'morning'
    );
  };

  const stepScene = (delta: number) => {
    const len = CARD_SCENE_CATALOG.length;
    const nextIdx = (sceneIndex + delta + len) % len;
    selectScene(CARD_SCENE_CATALOG[nextIdx].id);
  };

  // Keyboard shortcuts: Esc to close, H to toggle controls, Left/Right arrows to browse dioramas
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'h' || e.key === 'H') {
        setControlsOpen((v) => !v);
      } else if (e.key === 'ArrowRight') {
        stepScene(1);
      } else if (e.key === 'ArrowLeft') {
        stepScene(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sceneIndex, onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] w-screen h-screen overflow-hidden bg-[#241710]"
      role="dialog"
      aria-modal="true"
      aria-label="3D Card Diorama Showcase"
    >
      {/* Full-bleed 100vw x 100vh WebGL 3D Canvas */}
      <div className="w-full h-full">
        <CardDiorama3D
          sceneId={sceneId}
          variant="showcase"
          cameraPreset={cameraPreset}
          lightingMood={lightingMood}
          autoRotate={autoRotate}
        />
      </div>

      {/* Minimal Top-Left Scene Identity Badge (Solid rgba surface — NO backdrop-filter over WebGL) */}
      <div
        className="fixed top-4 left-4 z-10 max-w-sm rounded-2xl px-4 py-2.5 border border-[#5A3F2B] text-[#FFFBF2] shadow-lg"
        style={{ backgroundColor: 'rgba(36, 23, 16, 0.9)' }}
      >
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[#F8D682]">
          <span>
            3D Card Diorama {sceneIndex + 1} / {CARD_SCENE_CATALOG.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>Drag to Orbit · Scroll to Zoom</span>
        </div>
        <h2 className="font-display text-base sm:text-lg font-bold text-[#FFFBF2] leading-tight mt-0.5">
          {meta.title}
        </h2>
        {featuredCard ? (
          <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#E8D5B9]">
            <span className="truncate">
              Card: <strong className="text-[#FFFBF2]">{featuredCard.title}</strong>
            </span>
            {matchingCards.length > 1 && (
              <button
                type="button"
                onClick={() => setCardSampleIndex((i) => i + 1)}
                className="text-[11px] font-semibold text-[#F2B705] hover:underline shrink-0 cursor-pointer"
              >
                Next card ({matchingCards.length})
              </button>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#E8D5B9] mt-0.5">{meta.subtitle}</p>
        )}
      </div>

      {/* Top-Right Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close 3D Card Showcase"
        className="fixed top-4 right-4 z-10 px-3.5 py-2 rounded-xl border border-[#5A3F2B] text-[#FFFBF2] hover:bg-[#3A2519] text-xs font-bold inline-flex items-center gap-1.5 shadow-lg cursor-pointer"
        style={{ backgroundColor: 'rgba(36, 23, 16, 0.9)' }}
      >
        <X className="w-4 h-4" />
        <span>Close</span>
      </button>

      {/* Single Compact Collapsible Bottom Dock (Solid rgba — zero backdrop-filter) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(94vw,860px)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setControlsOpen((v) => !v)}
          className="pointer-events-auto mb-1.5 px-3 py-1 rounded-lg border border-[#5A3F2B] text-[11px] font-semibold text-[#F5E7CE] hover:text-white inline-flex items-center gap-1.5 shadow cursor-pointer"
          style={{ backgroundColor: 'rgba(36, 23, 16, 0.92)' }}
        >
          {controlsOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Hide Controls (H)
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Show Controls (H)
            </>
          )}
        </button>

        {controlsOpen && (
          <div
            className="pointer-events-auto w-full rounded-2xl border border-[#5A3F2B] px-3.5 py-2.5 text-[#FFFBF2] shadow-2xl space-y-2"
            style={{ backgroundColor: 'rgba(36, 23, 16, 0.93)' }}
          >
            {/* Row 1: Scene Picker Strip with Prev/Next */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepScene(-1)}
                aria-label="Previous 3D card scene"
                className="p-1.5 rounded-lg bg-[#3A271C] hover:bg-[#4D3426] text-[#F5E7CE] shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex-1 flex items-center gap-1.5 overflow-x-auto pb-0.5 market-scroll">
                {CARD_SCENE_CATALOG.map((item) => {
                  const active = item.id === sceneId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectScene(item.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                        active
                          ? 'bg-[#F2B705] text-[#241710] font-bold'
                          : 'bg-[#362318] text-[#E6D4B8] hover:bg-[#4A3122]'
                      }`}
                    >
                      {item.title.split(' ')[0]} {item.title.split(' ')[1]}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepScene(1)}
                aria-label="Next 3D card scene"
                className="p-1.5 rounded-lg bg-[#3A271C] hover:bg-[#4D3426] text-[#F5E7CE] shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Row 2: Camera Presets + Lighting Moods + Auto-Spin */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#4B3424] text-xs">
              <div className="flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#D8B98E] mr-0.5" />
                {(['hero', 'closeup', 'overhead'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCameraPreset(preset)}
                    className={`px-2.5 py-1 rounded-lg font-semibold capitalize cursor-pointer ${
                      cameraPreset === preset
                        ? 'bg-[#1E6B42] text-white'
                        : 'bg-[#362318] text-[#E6D4B8] hover:bg-[#4A3122]'
                    }`}
                  >
                    {preset === 'closeup' ? 'Close-Up' : preset}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-[#D8B98E] mr-0.5" />
                {(
                  [
                    { id: 'morning', label: 'Morning' },
                    { id: 'golden', label: 'Golden Hour' },
                    { id: 'squall', label: 'Squall' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLightingMood(m.id)}
                    className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                      lightingMood === m.id
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#362318] text-[#E6D4B8] hover:bg-[#4A3122]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`ml-1 px-2.5 py-1 rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    autoRotate
                      ? 'bg-[#FFFBF2] text-[#241710]'
                      : 'bg-[#362318] text-[#C8B294] hover:bg-[#4A3122]'
                  }`}
                >
                  <RotateCw className="w-3 h-3" />
                  Spin
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
