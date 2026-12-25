import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  ChevronDown,
  ChevronUp,
  Compass,
  Dices,
  Eye,
  Settings,
  Shield,
  Ticket,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { BOARD_IMAGE_URL, getSpaceById, TOTAL_SPACES } from './data/boardSpaces';
import {
  BOOTH_LEVELS,
  BUYER_DEALS,
  LOCAL_DELIVERIES,
  LUCKY_FIND_OUTCOMES,
  MARKET_BREAK_OUTCOMES,
  MARKET_CONDITIONS,
  PERK_CATALOG,
  PLAYER_COLORS,
  SOCIAL_MEDIA_OUTCOMES,
  SPECIAL_ORDERS,
} from './data/catalog';
import { FARM_LIFE_EVENTS, MARKET_MAYHEM_EVENTS, shuffleIds } from './data/events';
import {
  aiChooseEventOption,
  aiChoosePerk,
  aiChooseSetupOrRestock,
  aiShouldGambleBuyer,
  aiShouldUpgradeBooth,
} from './engine/aiVendor';
import { computePaydayPayout } from './engine/economy';
import {
  ActiveSpaceModalState,
  BoardSpace,
  EventCard,
  FloatingFeedback,
  GameConfig,
  GameState,
  Player,
} from './types/game';
import { CardGallery3DModal } from './components/CardGallery3DModal';
import { EventModal, EventResolutionPayload } from './components/EventModal';
import { MainMenu } from './components/MainMenu';
import { RulesModal, SettingsModal } from './components/PlayerPanels';
import { VictoryScreen } from './components/VictoryScreen';
import { CardSceneId } from './three/dioramas';
import { BoardCameraPreset, MarketBoard3D } from './three/MarketBoard3D';

export interface TheMarketGameProps {
  boardImageUrl?: string;
  onExitToSite?: () => void;
}

const STORAGE_KEY = 'the_market_jessica_farms_save_v2';

const MENU_PREVIEW_PLAYERS: Player[] = [
  {
    id: 'p_prev_1',
    name: 'Jessica',
    isAI: false,
    aiDifficulty: 'medium',
    token: 'honey_jar',
    color: PLAYER_COLORS[0].hex,
    position: 0,
    lap: 1,
    finishedFinalLap: false,
    cash: 200,
    boothLevel: 2,
    perks: [],
    doubleNext: false,
    feeWaiver: false,
    skipNextTurn: false,
    stats: { totalWon: 0, totalLost: 0, biggestPayday: 0, goodCards: 0, badCards: 0, timesSkipped: 0 },
  },
  {
    id: 'p_prev_2',
    name: 'Sunny',
    isAI: true,
    aiDifficulty: 'medium',
    token: 'bumblebee',
    color: PLAYER_COLORS[1].hex,
    position: 10,
    lap: 1,
    finishedFinalLap: false,
    cash: 200,
    boothLevel: 1,
    perks: [],
    doubleNext: false,
    feeWaiver: false,
    skipNextTurn: false,
    stats: { totalWon: 0, totalLost: 0, biggestPayday: 0, goodCards: 0, badCards: 0, timesSkipped: 0 },
  },
  {
    id: 'p_prev_3',
    name: 'Barnaby',
    isAI: true,
    aiDifficulty: 'easy',
    token: 'red_tractor',
    color: PLAYER_COLORS[2].hex,
    position: 20,
    lap: 1,
    finishedFinalLap: false,
    cash: 200,
    boothLevel: 3,
    perks: [],
    doubleNext: false,
    feeWaiver: false,
    skipNextTurn: false,
    stats: { totalWon: 0, totalLost: 0, biggestPayday: 0, goodCards: 0, badCards: 0, timesSkipped: 0 },
  },
];

function createPlayer(cfg: GameConfig['players'][number], idx: number, startingCash: number): Player {
  return {
    id: `p_${idx}_${Date.now()}`,
    name: cfg.name,
    isAI: cfg.isAI,
    aiDifficulty: cfg.aiDifficulty,
    token: cfg.token,
    color: cfg.color,
    position: 0,
    lap: 1,
    finishedFinalLap: false,
    cash: startingCash,
    boothLevel: 1,
    perks: [],
    doubleNext: false,
    feeWaiver: false,
    skipNextTurn: false,
    stats: {
      totalWon: 0,
      totalLost: 0,
      biggestPayday: 0,
      goodCards: 0,
      badCards: 0,
      timesSkipped: 0,
    },
  };
}

function createInitialGameState(config: GameConfig): GameState {
  const players = config.players.map((p, i) => createPlayer(p, i, config.startingCash));
  return {
    screen: 'PLAYING',
    config,
    players,
    currentPlayerIndex: 0,
    round: 1,
    turnPhase: 'WAITING_TO_ROLL',
    dice: [3, 4],
    isRolling: false,
    currentCondition: MARKET_CONDITIONS[0],
    activeModal: null,
    farmLifeDeckOrder: shuffleIds(FARM_LIFE_EVENTS),
    farmLifeDeckCursor: 0,
    mayhemDeckOrder: shuffleIds(MARKET_MAYHEM_EVENTS),
    mayhemDeckCursor: 0,
    finalRoundTriggered: false,
    turnNotification: `${players[0]?.name}'s turn! Click the 3D dice or press Roll.`,
    logs: [],
    lastSavedAt: Date.now(),
  };
}

function adjustCash(p: Player, delta: number): Player {
  const next = { ...p, stats: { ...p.stats } };
  next.cash = Math.max(0, next.cash + delta);
  if (delta > 0) {
    next.stats.totalWon += delta;
    if (delta > next.stats.biggestPayday) next.stats.biggestPayday = delta;
  } else if (delta < 0) {
    next.stats.totalLost += Math.abs(delta);
  }
  return next;
}

function loadSavedState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.players) || parsed.players.length === 0) return null;
    if (parsed.screen === 'VICTORY') return null;
    return {
      ...parsed,
      isRolling: false,
      turnPhase: parsed.activeModal ? 'RESOLVING_SPACE' : 'WAITING_TO_ROLL',
    };
  } catch {
    return null;
  }
}

export const TheMarketGame: React.FC<TheMarketGameProps> = ({
  boardImageUrl = BOARD_IMAGE_URL,
  onExitToSite,
}) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [savedExists, setSavedExists] = useState<boolean>(() => Boolean(loadSavedState()));
  const [cameraPreset, setCameraPreset] = useState<BoardCameraPreset>('board');
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [focusPlayerSeq, setFocusPlayerSeq] = useState<{ playerId: string; nonce: number } | null>(null);
  const [highlightedSpaceId, setHighlightedSpaceId] = useState<number | null>(null);
  const [feedbacks, setFeedbacks] = useState<FloatingFeedback[]>([]);
  const [inspectedSpace, setInspectedSpace] = useState<BoardSpace | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [gallery3DScene, setGallery3DScene] = useState<CardSceneId | null>(null);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [volume, setVolume] = useState(() => soundEngine.getVolume());
  const [ambienceEnabled, setAmbienceEnabled] = useState(() => soundEngine.isAmbienceEnabled());

  const stateRef = useRef<GameState | null>(null);
  stateRef.current = gameState;
  const moveTimersRef = useRef<number[]>([]);
  const clearTimers = () => {
    moveTimersRef.current.forEach((id) => window.clearTimeout(id));
    moveTimersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  // Persist simplified state cleanly
  useEffect(() => {
    if (!gameState || gameState.screen === 'VICTORY') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...gameState, lastSavedAt: Date.now() }));
      setSavedExists(true);
    } catch {
      // ignore quota issues
    }
  }, [gameState]);

  const spawnFeedback = useCallback((spaceId: number, text: string, kind: 'gain' | 'loss' | 'info') => {
    const id = `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setFeedbacks((prev) => [...prev, { id, text, kind, spaceId }]);
    const tid = window.setTimeout(() => {
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    }, 1800);
    moveTimersRef.current.push(tid);
  }, []);

  const drawEventCard = useCallback((st: GameState, deck: 'farm_life' | 'market_mayhem') => {
    if (deck === 'farm_life') {
      const order = st.farmLifeDeckCursor >= st.farmLifeDeckOrder.length
        ? shuffleIds(FARM_LIFE_EVENTS)
        : st.farmLifeDeckOrder;
      const cursor = st.farmLifeDeckCursor >= st.farmLifeDeckOrder.length ? 0 : st.farmLifeDeckCursor;
      const id = order[cursor];
      const card = FARM_LIFE_EVENTS.find((c) => c.id === id) || FARM_LIFE_EVENTS[0];
      return {
        card,
        nextPatch: { farmLifeDeckOrder: order, farmLifeDeckCursor: cursor + 1 },
      };
    }
    const order = st.mayhemDeckCursor >= st.mayhemDeckOrder.length
      ? shuffleIds(MARKET_MAYHEM_EVENTS)
      : st.mayhemDeckOrder;
    const cursor = st.mayhemDeckCursor >= st.mayhemDeckOrder.length ? 0 : st.mayhemDeckCursor;
    const id = order[cursor];
    const card = MARKET_MAYHEM_EVENTS.find((c) => c.id === id) || MARKET_MAYHEM_EVENTS[0];
    return {
      card,
      nextPatch: { mayhemDeckOrder: order, mayhemDeckCursor: cursor + 1 },
    };
  }, []);

  const buildModalForSpace = useCallback(
    (st: GameState, player: Player, space: BoardSpace): { modal: ActiveSpaceModalState; patch: Partial<GameState> } => {
      const modal: ActiveSpaceModalState = { space };
      const patch: Partial<GameState> = {};

      switch (space.type) {
        case 'farm_life_event': {
          const drawn = drawEventCard(st, 'farm_life');
          modal.eventCard = drawn.card;
          Object.assign(patch, drawn.nextPatch);
          break;
        }
        case 'market_mayhem': {
          const drawn = drawEventCard(st, 'market_mayhem');
          modal.eventCard = drawn.card;
          Object.assign(patch, drawn.nextPatch);
          break;
        }
        case 'customer_rush': {
          modal.rushBonus = 65 + Math.floor(Math.random() * 5) * 15; // $65..$125
          break;
        }
        case 'local_delivery': {
          modal.deliveryOrder =
            LOCAL_DELIVERIES[Math.floor(Math.random() * LOCAL_DELIVERIES.length)];
          break;
        }
        case 'special_order': {
          modal.deliveryOrder =
            SPECIAL_ORDERS[Math.floor(Math.random() * SPECIAL_ORDERS.length)];
          break;
        }
        case 'buy_inventory': {
          modal.luckyFind =
            LUCKY_FIND_OUTCOMES[Math.floor(Math.random() * LUCKY_FIND_OUTCOMES.length)];
          break;
        }
        case 'meet_a_buyer': {
          modal.buyerOffer = BUYER_DEALS[Math.floor(Math.random() * BUYER_DEALS.length)];
          break;
        }
        case 'social_media_boost': {
          modal.socialOutcome =
            SOCIAL_MEDIA_OUTCOMES[Math.floor(Math.random() * SOCIAL_MEDIA_OUTCOMES.length)];
          break;
        }
        case 'market_fee': {
          modal.feeWaived = player.feeWaiver;
          break;
        }
        case 'market_break': {
          modal.breakOutcome =
            MARKET_BREAK_OUTCOMES[Math.floor(Math.random() * MARKET_BREAK_OUTCOMES.length)];
          break;
        }
        case 'start': {
          modal.startBonus = 50;
          break;
        }
        case 'market_close': {
          const bonus = 40 + player.boothLevel * 10;
          modal.closeSummary = {
            bonus,
            lap: Math.min(player.lap, st.config.targetLaps),
            isFinalLapTrigger: player.lap >= st.config.targetLaps,
          };
          break;
        }
        default:
          break;
      }

      return { modal, patch };
    },
    [drawEventCard]
  );

  const advanceTurn = useCallback(() => {
    setGameState((prev) => {
      if (!prev) return prev;
      const allDone = prev.players.every((p) => p.finishedFinalLap);
      if (allDone) {
        soundEngine.playVictory();
        try {
          localStorage.removeItem(STORAGE_KEY);
          setSavedExists(false);
        } catch {
          // ignore
        }
        return { ...prev, screen: 'VICTORY', activeModal: null, turnPhase: 'TURN_COMPLETE' };
      }

      const nextIdx = (prev.currentPlayerIndex + 1) % prev.players.length;
      const nextRound = nextIdx === 0 ? prev.round + 1 : prev.round;
      const nextPlayer = prev.players[nextIdx];
      // Occasional fresh weather every new round for fun variety
      const nextCondition =
        nextIdx === 0 && nextRound % 2 === 1
          ? MARKET_CONDITIONS[Math.floor(Math.random() * MARKET_CONDITIONS.length)]
          : prev.currentCondition;

      if (nextPlayer.skipNextTurn) {
        soundEngine.playExpense();
        const updatedPlayers = prev.players.map((p, i) =>
          i === nextIdx ? { ...p, skipNextTurn: false, stats: { ...p.stats, timesSkipped: p.stats.timesSkipped + 1 } } : p
        );
        return {
          ...prev,
          players: updatedPlayers,
          currentPlayerIndex: nextIdx,
          round: nextRound,
          currentCondition: nextCondition,
          turnPhase: 'TURN_COMPLETE',
          activeModal: null,
          turnNotification: `${nextPlayer.name} sits out a turn chatting with shoppers!`,
        };
      }

      setHighlightedSpaceId(null);
      return {
        ...prev,
        currentPlayerIndex: nextIdx,
        round: nextRound,
        currentCondition: nextCondition,
        turnPhase: 'WAITING_TO_ROLL',
        activeModal: null,
        turnNotification: `${nextPlayer.name}'s turn! Click the 3D dice or press Roll.`,
      };
    });
  }, []);

  const applyResolution = useCallback(
    (payload: EventResolutionPayload, overrideModal?: ActiveSpaceModalState) => {
      const cur = stateRef.current;
      if (!cur) return;
      const modal = overrideModal || cur.activeModal;
      if (!modal) return;

      const idx = cur.currentPlayerIndex;
      const player0 = cur.players[idx];
      let p: Player = { ...player0, perks: [...player0.perks], stats: { ...player0.stats } };
      let nextCondition = cur.currentCondition;
      let toast = '';

      switch (payload.type) {
        case 'payday':
        case 'customer_rush':
        case 'delivery': {
          const base =
            payload.type === 'customer_rush'
              ? modal.rushBonus || 75
              : payload.type === 'delivery'
              ? modal.deliveryOrder?.cashPayout || 70
              : modal.space.baseAmount || 50;
          const q = computePaydayPayout(base, p, cur.currentCondition);
          p = adjustCash(p, q.total);
          p.doubleNext = false;
          p.stats.goodCards += 1;
          soundEngine.playCashRegister();
          spawnFeedback(modal.space.id, `+$${q.total}${q.doubled ? ' (2x!)' : ''}`, 'gain');
          toast = `${p.name} collected +$${q.total}!`;
          break;
        }
        case 'lucky_find': {
          const lf = modal.luckyFind;
          if (lf) {
            p = adjustCash(p, lf.cashBonus);
            if (lf.grantsDoubleNext) p.doubleNext = true;
            if (lf.grantsFeeWaiver) p.feeWaiver = true;
            p.stats.goodCards += 1;
            soundEngine.playCoins();
            spawnFeedback(modal.space.id, `+$${lf.cashBonus}`, 'gain');
            toast = `${p.name} found ${lf.title} (+$${lf.cashBonus})!`;
          }
          break;
        }
        case 'restock_choice':
        case 'setup_choice': {
          if (payload.choice === 'double') {
            p.doubleNext = true;
            soundEngine.playSocialViral();
            spawnFeedback(modal.space.id, '2x NEXT!', 'info');
            toast = `${p.name} unlocked 2x Next Payday!`;
          } else if (payload.choice === 'waiver') {
            p.feeWaiver = true;
            soundEngine.playUpgrade();
            spawnFeedback(modal.space.id, 'FEE WAIVER', 'info');
            toast = `${p.name} grabbed a Free Fee Waiver!`;
          } else {
            const amt = payload.type === 'restock_choice' ? 55 : 50;
            p = adjustCash(p, amt);
            soundEngine.playCoins();
            spawnFeedback(modal.space.id, `+$${amt}`, 'gain');
            toast = `${p.name} pocketed +$${amt}!`;
          }
          break;
        }
        case 'upgrade_booth': {
          if (p.boothLevel < 4) {
            const nextLvl = (p.boothLevel + 1) as 2 | 3 | 4;
            const cost = BOOTH_LEVELS[nextLvl].upgradeCost;
            if (p.cash >= cost) {
              p = adjustCash(p, -cost);
              p.boothLevel = nextLvl;
              soundEngine.playUpgrade();
              spawnFeedback(modal.space.id, `BOOTH LV.${nextLvl}!`, 'info');
              toast = `${p.name} upgraded to ${BOOTH_LEVELS[nextLvl].name}!`;
            }
          }
          break;
        }
        case 'buy_perk': {
          const info = PERK_CATALOG.find((k) => k.id === payload.perkId);
          if (info && !p.perks.includes(info.id) && p.cash >= info.cost) {
            p = adjustCash(p, -info.cost);
            p.perks.push(info.id);
            soundEngine.playUpgrade();
            spawnFeedback(modal.space.id, info.name, 'info');
            toast = `${p.name} bought ${info.name}!`;
          }
          break;
        }
        case 'market_fee': {
          if (p.feeWaiver) {
            p.feeWaiver = false;
            soundEngine.playCoins();
            spawnFeedback(modal.space.id, 'WAIVED!', 'info');
            toast = `${p.name}'s Fee Waiver saved $50!`;
          } else {
            p = adjustCash(p, -50);
            p.stats.badCards += 1;
            soundEngine.playExpense();
            spawnFeedback(modal.space.id, '-$50', 'loss');
            toast = `${p.name} paid the $50 Market Fee.`;
          }
          break;
        }
        case 'social_boost': {
          const s = modal.socialOutcome;
          if (s) {
            p = adjustCash(p, s.instantCash);
            if (s.grantsDoubleNext) p.doubleNext = true;
            p.stats.goodCards += 1;
            soundEngine.playSocialViral();
            spawnFeedback(modal.space.id, `+$${s.instantCash} & 2x!`, 'gain');
            toast = `${p.name} went viral (+$${s.instantCash} & 2x Next)!`;
          }
          break;
        }
        case 'buyer_decision': {
          const offer = modal.buyerOffer;
          if (offer) {
            if (payload.gamble) {
              const roll = payload.gambleRoll ?? 1 + Math.floor(Math.random() * 6);
              const won = roll >= offer.winThreshold;
              const pay = won ? offer.riskWinCash : offer.riskLoseCash;
              p = adjustCash(p, pay);
              if (won) p.stats.goodCards += 1;
              soundEngine[won ? 'playCashRegister' : 'playCoins']();
              spawnFeedback(modal.space.id, `+$${pay}`, won ? 'gain' : 'info');
              toast = `${p.name} rolled a ${roll} with the buyer (+$${pay})!`;
            } else {
              p = adjustCash(p, offer.safeCash);
              soundEngine.playCoins();
              spawnFeedback(modal.space.id, `+$${offer.safeCash}`, 'gain');
              toast = `${p.name} took the safe deal (+$${offer.safeCash}).`;
            }
          }
          break;
        }
        case 'event_card': {
          const card: EventCard | undefined = modal.eventCard;
          if (card) {
            const eff =
              card.options && payload.optionIndex !== undefined
                ? card.options[payload.optionIndex].effect
                : card.effect;
            if (eff) {
              let delta = eff.cashDelta ?? 0;
              if (delta < 0 && eff.weatherProof && p.perks.includes('storm_shield')) {
                delta = 0;
                toast = `Storm Shield protected ${p.name}!`;
              } else if (delta > 0 && p.perks.includes('lucky_charm')) {
                delta += 25;
              }
              if (delta !== 0) {
                p = adjustCash(p, delta);
                spawnFeedback(
                  modal.space.id,
                  delta > 0 ? `+$${delta}` : `-$${Math.abs(delta)}`,
                  delta > 0 ? 'gain' : 'loss'
                );
              }
              if (eff.doubleNext) p.doubleNext = true;
              if (eff.feeWaiver) p.feeWaiver = true;
              if (eff.skipNextTurn) {
                p.skipNextTurn = true;
                spawnFeedback(modal.space.id, 'SKIP NEXT!', 'loss');
              }
              if (eff.shiftMarketConditionId) {
                const found = MARKET_CONDITIONS.find((c) => c.id === eff.shiftMarketConditionId);
                if (found) nextCondition = found;
              }
              if (delta > 0 || eff.doubleNext || eff.feeWaiver) {
                p.stats.goodCards += 1;
                soundEngine.playCoins();
              } else if (delta < 0 || eff.skipNextTurn) {
                p.stats.badCards += 1;
                soundEngine.playExpense();
              } else {
                soundEngine.playClick();
              }
              if (!toast) toast = `${p.name}: ${card.title}`;
            }
          }
          break;
        }
        case 'market_break': {
          const b = modal.breakOutcome;
          if (b) {
            p = adjustCash(p, b.cashBonus);
            if (b.grantsFeeWaiver) p.feeWaiver = true;
            p.skipNextTurn = false;
            soundEngine.playCoins();
            spawnFeedback(modal.space.id, `+$${b.cashBonus}`, 'gain');
            toast = `${p.name} took a cozy Market Break (+$${b.cashBonus})!`;
          }
          break;
        }
        case 'start_ack': {
          const bonus = modal.startBonus ?? 50;
          p = adjustCash(p, bonus);
          soundEngine.playCashRegister();
          spawnFeedback(0, `+$${bonus}`, 'gain');
          toast = `${p.name} landed on START (+$${bonus})!`;
          break;
        }
        case 'market_close_ack': {
          const bonus = modal.closeSummary?.bonus ?? 50;
          p = adjustCash(p, bonus);
          soundEngine.playCashRegister();
          spawnFeedback(10, `+$${bonus}`, 'gain');
          toast = `${p.name} collected the Market Close bonus (+$${bonus})!`;
          break;
        }
        case 'skip':
        default:
          toast = `${p.name} kept rolling!`;
          break;
      }

      setGameState((prev) => {
        if (!prev) return prev;
        const nextPlayers = prev.players.map((pl, i) => (i === idx ? p : pl));
        return {
          ...prev,
          players: nextPlayers,
          currentCondition: nextCondition,
          activeModal: null,
          turnPhase: 'TURN_COMPLETE',
          turnNotification: toast || `${p.name}'s turn complete!`,
        };
      });
    },
    [spawnFeedback]
  );

  // Trigger AI decisions gracefully with short readable banner
  const scheduleAIResolution = useCallback(
    (player: Player, modal: ActiveSpaceModalState) => {
      let payload: EventResolutionPayload = { type: 'skip' };
      let summary = '';

      switch (modal.space.type) {
        case 'sell_goods':
          payload = { type: 'payday' };
          summary = `Collected payday bonus!`;
          break;
        case 'customer_rush':
          payload = { type: 'customer_rush' };
          summary = `Served the rushing crowd!`;
          break;
        case 'local_delivery':
        case 'special_order':
          payload = { type: 'delivery' };
          summary = `Completed a quick order!`;
          break;
        case 'buy_inventory':
          payload = { type: 'lucky_find' };
          summary = modal.luckyFind?.title || 'Found a lucky bonus!';
          break;
        case 'restock_supplies': {
          const c = aiChooseSetupOrRestock(player, modal);
          payload = { type: 'restock_choice', choice: c };
          summary = c === 'double' ? 'Grabbed a 2x Next Payday!' : 'Took +$55 cash!';
          break;
        }
        case 'setup_booth': {
          const c = aiChooseSetupOrRestock(player, modal);
          payload = { type: 'setup_choice', choice: c };
          summary =
            c === 'double'
              ? 'Picked 2x Next Payday!'
              : c === 'waiver'
              ? 'Picked a Fee Waiver!'
              : 'Picked +$50 cash!';
          break;
        }
        case 'upgrade_booth':
          if (aiShouldUpgradeBooth(player)) {
            payload = { type: 'upgrade_booth' };
            summary = `Upgraded their booth to Lv.${player.boothLevel + 1}!`;
          } else {
            payload = { type: 'skip' };
            summary = 'Saved cash for now.';
          }
          break;
        case 'equipment_upgrade': {
          const pid = aiChoosePerk(player);
          if (pid) {
            payload = { type: 'buy_perk', perkId: pid };
            const info = PERK_CATALOG.find((x) => x.id === pid);
            summary = `Bought ${info?.name || 'Lucky Gear'}!`;
          } else {
            payload = { type: 'skip' };
            summary = 'Skipped gear shop.';
          }
          break;
        }
        case 'market_fee':
          payload = { type: 'market_fee' };
          summary = player.feeWaiver ? 'Waived the $50 fee!' : 'Paid the $50 Market Fee.';
          break;
        case 'social_media_boost':
          payload = { type: 'social_boost' };
          summary = 'Went viral! (+Cash & 2x Next)';
          break;
        case 'meet_a_buyer': {
          const gamble = aiShouldGambleBuyer(player);
          payload = {
            type: 'buyer_decision',
            gamble,
            gambleRoll: gamble ? 1 + Math.floor(Math.random() * 6) : undefined,
          };
          summary = gamble ? 'Gambled with the buyer!' : 'Took the safe buyer check.';
          break;
        }
        case 'farm_life_event':
        case 'market_mayhem': {
          const optIdx = aiChooseEventOption(player, modal);
          payload = { type: 'event_card', optionIndex: optIdx };
          summary = modal.eventCard?.title || 'Drew an event card!';
          break;
        }
        case 'market_break':
          payload = { type: 'market_break' };
          summary = 'Took a cozy coffee break!';
          break;
        case 'start':
          payload = { type: 'start_ack' };
          summary = 'Landed right on START (+$50)!';
          break;
        case 'market_close':
          payload = { type: 'market_close_ack' };
          summary = 'Grabbed the Market Close bonus!';
          break;
      }

      setGameState((prev) =>
        prev && prev.activeModal ? { ...prev, activeModal: { ...modal, aiSummary: summary } } : prev
      );
      const t = window.setTimeout(() => {
        applyResolution(payload, modal);
      }, 1150);
      moveTimersRef.current.push(t);
    },
    [applyResolution]
  );

  // Roll two 3D dice directly on the board, hop space by space, then resolve!
  const handleRollDice = useCallback(() => {
    const cur = stateRef.current;
    if (!cur || cur.screen !== 'PLAYING' || cur.turnPhase !== 'WAITING_TO_ROLL' || cur.isRolling) {
      return;
    }
    soundEngine.unlock();
    soundEngine.playDiceRoll();

    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const total = d1 + d2;
    const activeIdx = cur.currentPlayerIndex;

    setGameState((prev) =>
      prev
        ? {
            ...prev,
            dice: [d1, d2],
            isRolling: true,
            turnPhase: 'ROLLING_DICE',
            turnNotification: `${prev.players[activeIdx].name} is rolling the 3D dice...`,
          }
        : prev
    );

    const rollTimer = window.setTimeout(() => {
      setGameState((prev) =>
        prev
          ? {
              ...prev,
              isRolling: false,
              turnPhase: 'MOVING_TOKEN',
              turnNotification: `${prev.players[activeIdx].name} rolled ${d1} + ${d2} = ${total}!`,
            }
          : prev
      );

      let step = 0;
      const startPos = cur.players[activeIdx].position;

      const doStep = () => {
        step += 1;
        const nextPos = (startPos + step) % TOTAL_SPACES;
        const passedStart = nextPos === 0 && step > 0;
        soundEngine.playTokenHop(step);
        setHighlightedSpaceId(nextPos);

        setGameState((prev) => {
          if (!prev) return prev;
          const updated = prev.players.map((p, i) => {
            if (i !== activeIdx) return p;
            let pl = { ...p, position: nextPos, stats: { ...p.stats } };
            if (passedStart) {
              const nextLap = pl.lap + 1;
              pl = adjustCash(pl, 100);
              pl.lap = nextLap;
              if (nextLap > prev.config.targetLaps) {
                pl.finishedFinalLap = true;
              }
              soundEngine.playCoins();
              spawnFeedback(0, '+$100 PASS START', 'gain');
            }
            return pl;
          });
          return { ...prev, players: updated };
        });

        if (step < total) {
          const stTimer = window.setTimeout(doStep, 230);
          moveTimersRef.current.push(stTimer);
        } else {
          // Landed!
          const landTimer = window.setTimeout(() => {
            const latest = stateRef.current;
            if (!latest) return;
            const landedPlayer = latest.players[activeIdx];
            const landedSpace = getSpaceById(landedPlayer.position);
            soundEngine.playCardFlip();
            const built = buildModalForSpace(latest, landedPlayer, landedSpace);
            setGameState((prev) =>
              prev
                ? {
                    ...prev,
                    ...built.patch,
                    turnPhase: 'RESOLVING_SPACE',
                    activeModal: built.modal,
                  }
                : prev
            );
            if (landedPlayer.isAI) {
              scheduleAIResolution(landedPlayer, built.modal);
            }
          }, 340);
          moveTimersRef.current.push(landTimer);
        }
      };

      const startMove = window.setTimeout(doStep, 180);
      moveTimersRef.current.push(startMove);
    }, 850);
    moveTimersRef.current.push(rollTimer);
  }, [buildModalForSpace, scheduleAIResolution, spawnFeedback]);

  // Auto-advance AI turns & auto-roll when it's an AI player's turn
  useEffect(() => {
    if (!gameState || gameState.screen !== 'PLAYING') return;
    if (showRules || showSettings || gallery3DScene) return;
    const active = gameState.players[gameState.currentPlayerIndex];
    if (!active) return;

    if (active.isAI && gameState.turnPhase === 'WAITING_TO_ROLL' && !gameState.activeModal) {
      const id = window.setTimeout(() => handleRollDice(), 750);
      moveTimersRef.current.push(id);
      return () => window.clearTimeout(id);
    }
    if (gameState.turnPhase === 'TURN_COMPLETE' && !gameState.activeModal) {
      const id = window.setTimeout(() => advanceTurn(), active.isAI ? 900 : 1100);
      moveTimersRef.current.push(id);
      return () => window.clearTimeout(id);
    }
  }, [gameState, showRules, showSettings, gallery3DScene, handleRollDice, advanceTurn]);

  // Keyboard shortcuts: Space/Enter rolls dice, H toggles bottom dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((v) => !v);
      } else if (
        (e.key === ' ' || e.key === 'Enter') &&
        gameState?.screen === 'PLAYING' &&
        !gameState.activeModal &&
        !showRules &&
        !showSettings &&
        !gallery3DScene
      ) {
        const active = gameState.players[gameState.currentPlayerIndex];
        if (active && !active.isAI && gameState.turnPhase === 'WAITING_TO_ROLL') {
          e.preventDefault();
          handleRollDice();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameState, showRules, showSettings, gallery3DScene, handleRollDice]);

  const activePlayer = gameState ? gameState.players[gameState.currentPlayerIndex] : null;
  const canHumanRoll = Boolean(
    gameState?.screen === 'PLAYING' &&
      activePlayer &&
      !activePlayer.isAI &&
      gameState.turnPhase === 'WAITING_TO_ROLL' &&
      !gameState.activeModal
  );

  // Pause 3D board rendering whenever a full modal/gallery covers the screen
  const boardPaused = Boolean(
    gameState?.activeModal || gallery3DScene || showRules || showSettings
  );

  const boardPlayers = useMemo(
    () => (gameState ? gameState.players : MENU_PREVIEW_PLAYERS),
    [gameState]
  );

  const startNewGame = (cfg: GameConfig) => {
    clearTimers();
    soundEngine.unlock();
    soundEngine.playClick();
    setGameState(createInitialGameState(cfg));
    setCameraPreset('board');
    setHighlightedSpaceId(0);
    setInspectedSpace(null);
  };

  const resumeSaved = () => {
    const loaded = loadSavedState();
    if (loaded) {
      soundEngine.unlock();
      setGameState(loaded);
      setCameraPreset('board');
    }
  };

  const handleToggleMute = () => {
    soundEngine.unlock();
    const next = !muted;
    soundEngine.setMuted(next);
    setMuted(next);
  };

  return (
    <div className="jf-market-root fixed inset-0 w-screen h-screen overflow-hidden bg-[#DCEBF2]">
      {/* === FULL-VIEWPORT LIVE 3D GAME BOARD === */}
      <MarketBoard3D
        players={boardPlayers}
        currentPlayerIndex={gameState ? gameState.currentPlayerIndex : 0}
        dice={gameState ? gameState.dice : [3, 4]}
        isRolling={gameState ? gameState.isRolling : false}
        canRoll={canHumanRoll}
        condition={gameState?.currentCondition}
        cameraPreset={cameraPreset}
        ambientOrbit={!gameState || gameState.screen === 'MENU'}
        paused={boardPaused}
        boardImageUrl={boardImageUrl}
        highlightedSpaceId={highlightedSpaceId}
        focusPlayerSeq={focusPlayerSeq}
        feedbacks={feedbacks}
        onRollDice={handleRollDice}
        onSelectSpace={(sp) => {
          if (gameState?.screen === 'PLAYING') setInspectedSpace(sp);
        }}
      />

      {/* === MENU OVERLAY === */}
      {(!gameState || gameState.screen === 'MENU') && (
        <MainMenu
          hasSavedGame={savedExists}
          onStartGame={startNewGame}
          onResumeGame={resumeSaved}
          onOpenRules={() => setShowRules(true)}
          onOpen3DGallery={() => setGallery3DScene('honey_harvest')}
          onExitToSite={onExitToSite}
        />
      )}

      {/* === ULTRA-CLEAN PLAYING HUD (NO SIDEBARS, NO BACKDROP-FILTER!) === */}
      {gameState && gameState.screen === 'PLAYING' && activePlayer && (
        <>
          {/* Slim Top Bar */}
          <header
            className="fixed top-0 inset-x-0 z-20 h-12 px-3 sm:px-4 flex items-center justify-between gap-2 text-[#FFFBF2] border-b border-[#5A3F2B]"
            style={{ backgroundColor: 'rgba(36, 23, 16, 0.92)' }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display font-bold text-sm sm:text-base text-[#FDE68A] truncate">
                The Market
              </span>
              <span className="hidden sm:inline text-[#A68C72]">·</span>
              <span className="hidden sm:inline text-xs font-medium text-[#E8D5B9] truncate">
                Lap {Math.min(activePlayer.lap, gameState.config.targetLaps)}/
                {gameState.config.targetLaps} · {gameState.currentCondition.title}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setGallery3DScene('honey_harvest')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#3A271C] text-[#FDE68A] hover:bg-[#4D3426] inline-flex items-center gap-1 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">3D Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setShowRules(true)}
                aria-label="Rules"
                className="p-1.5 rounded-lg bg-[#3A271C] text-[#E8D5B9] hover:bg-[#4D3426] cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="p-1.5 rounded-lg bg-[#3A271C] text-[#E8D5B9] hover:bg-[#4D3426] cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                aria-label="Settings"
                className="p-1.5 rounded-lg bg-[#3A271C] text-[#E8D5B9] hover:bg-[#4D3426] cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Compact Top-Left Clickable Player Cash Chips */}
          <div className="fixed top-14 left-3 z-20 flex flex-col gap-1.5 pointer-events-none">
            {gameState.players.map((p, i) => {
              const isTurn = i === gameState.currentPlayerIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    setFocusPlayerSeq({ playerId: p.id, nonce: Date.now() })
                  }
                  title={`Focus camera on ${p.name}`}
                  className={`pointer-events-auto flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition-transform hover:scale-[1.03] cursor-pointer shadow-md ${
                    isTurn
                      ? 'border-[#F2B705] text-[#FFFBF2]'
                      : 'border-[#5A3F2B] text-[#E8D5B9]'
                  }`}
                  style={{
                    backgroundColor: isTurn
                      ? 'rgba(30, 107, 66, 0.94)'
                      : 'rgba(36, 23, 16, 0.88)',
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="font-semibold text-xs truncate max-w-[82px]">
                    {p.name}
                  </span>
                  <span className="font-mono-num font-extrabold text-xs text-[#FDE68A]">
                    ${p.cash}
                  </span>
                  <span className="text-[10px] opacity-80">L{p.boothLevel}</span>
                  {p.doubleNext && <Zap className="w-3 h-3 text-[#FDE047]" />}
                  {p.feeWaiver && <Ticket className="w-3 h-3 text-[#93C5FD]" />}
                  {p.perks.includes('storm_shield') && (
                    <Shield className="w-3 h-3 text-[#86EFAC]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Click-to-Inspect Space Popover */}
          {inspectedSpace && (
            <div
              className="fixed top-14 right-3 z-20 max-w-[230px] rounded-xl border border-[#6E4D31] p-3 text-[#FFFBF2] shadow-xl"
              style={{ backgroundColor: 'rgba(36, 23, 16, 0.94)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-display font-bold text-sm text-[#FDE68A]">
                  {inspectedSpace.label}
                </span>
                <button
                  type="button"
                  onClick={() => setInspectedSpace(null)}
                  className="text-xs text-[#C8B294] hover:text-white cursor-pointer"
                >
                  ×
                </button>
              </div>
              <p className="text-xs text-[#E8D5B9] mt-1 leading-snug">
                {inspectedSpace.description}
              </p>
            </div>
          )}

          {/* Slim Collapsible Bottom Action Dock */}
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(94vw,680px)] flex flex-col items-center pointer-events-none">
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              className="pointer-events-auto mb-1 px-2.5 py-0.5 rounded-lg border border-[#5A3F2B] text-[10px] font-semibold text-[#E8D5B9] hover:text-white inline-flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'rgba(36, 23, 16, 0.9)' }}
            >
              {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
              {dockOpen ? 'Hide UI (H)' : 'Show UI (H)'}
            </button>

            {dockOpen && (
              <div
                className="pointer-events-auto w-full rounded-2xl border border-[#5A3F2B] px-3.5 py-2.5 shadow-2xl flex flex-wrap items-center justify-between gap-2.5 text-[#FFFBF2]"
                style={{ backgroundColor: 'rgba(36, 23, 16, 0.93)' }}
              >
                {/* Camera Presets */}
                <div className="flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-[#C8B294] mr-0.5 hidden sm:inline" />
                  {(
                    [
                      { id: 'board', label: 'Board' },
                      { id: 'follow', label: 'Follow' },
                      { id: 'top', label: 'Top' },
                    ] as const
                  ).map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => setCameraPreset(cam.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        cameraPreset === cam.id
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[#3A271C] text-[#E8D5B9] hover:bg-[#4D3426]'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>

                {/* Status / Toast */}
                <div className="flex-1 min-w-[140px] text-center text-xs font-medium text-[#F5E7CE] truncate">
                  {gameState.turnNotification}
                </div>

                {/* Primary Roll Button + Dice Readout */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="font-mono-num text-xs font-bold text-[#FDE68A] px-2 py-1 rounded-lg bg-[#2D1D14] border border-[#5A3F2B]">
                    {gameState.dice[0]} + {gameState.dice[1]}
                  </div>
                  <button
                    type="button"
                    disabled={!canHumanRoll}
                    onClick={handleRollDice}
                    className="px-4 py-2 rounded-xl font-display font-bold text-sm bg-[#1E6B42] text-white hover:bg-[#175534] disabled:opacity-45 shadow-md inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {gameState.isRolling ? (
                      <>
                        <Dices className="w-4 h-4 animate-spin" />
                        Rolling...
                      </>
                    ) : canHumanRoll ? (
                      <>
                        <Dices className="w-4 h-4" />
                        Roll Dice
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        {activePlayer.isAI ? 'AI Turn' : 'Moving...'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* === EVENT / SPACE MODAL (with live 3D Card Diorama!) === */}
      {gameState?.activeModal && activePlayer && (
        <EventModal
          modal={gameState.activeModal}
          player={activePlayer}
          condition={gameState.currentCondition}
          onResolve={applyResolution}
          onOpenShowcase3D={(sceneId) => setGallery3DScene(sceneId)}
          suppress3D={Boolean(gallery3DScene)}
        />
      )}

      {/* === VICTORY SCREEN === */}
      {gameState?.screen === 'VICTORY' && (
        <VictoryScreen
          players={gameState.players}
          onPlayAgain={() => startNewGame(gameState.config)}
          onMainMenu={() => {
            clearTimers();
            setGameState(null);
            setHighlightedSpaceId(null);
          }}
        />
      )}

      {/* === FULL-SCREEN 3D CARD GALLERY === */}
      {gallery3DScene && (
        <CardGallery3DModal
          initialSceneId={gallery3DScene}
          onClose={() => setGallery3DScene(null)}
        />
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {showSettings && (
        <SettingsModal
          muted={muted}
          volume={volume}
          ambienceEnabled={ambienceEnabled}
          onToggleMute={handleToggleMute}
          onChangeVolume={(v) => {
            soundEngine.unlock();
            soundEngine.setVolume(v);
            setVolume(v);
          }}
          onToggleAmbience={() => {
            soundEngine.unlock();
            const next = !ambienceEnabled;
            soundEngine.setAmbience(next);
            setAmbienceEnabled(next);
          }}
          onResetGame={() => {
            if (gameState) startNewGame(gameState.config);
          }}
          onMainMenu={() => {
            clearTimers();
            setGameState(null);
          }}
          onExitToSite={onExitToSite}
          onClose={() => setShowSettings(false)}
        />
      )}

    </div>
  );
};
