export type AppScreen = 'MENU' | 'PLAYING' | 'VICTORY';

export type GameModeId = 'quick' | 'classic' | 'long' | 'custom';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export type TokenId =
  | 'honey_jar'
  | 'bumblebee'
  | 'red_tractor'
  | 'market_tent'
  | 'delivery_truck'
  | 'sunflower';

export type PerkId = 'storm_shield' | 'card_reader' | 'lucky_charm';

export type SpaceType =
  | 'start'
  | 'buy_inventory'
  | 'sell_goods'
  | 'customer_rush'
  | 'upgrade_booth'
  | 'equipment_upgrade'
  | 'market_fee'
  | 'social_media_boost'
  | 'meet_a_buyer'
  | 'restock_supplies'
  | 'farm_life_event'
  | 'market_mayhem'
  | 'local_delivery'
  | 'special_order'
  | 'market_break'
  | 'market_close'
  | 'setup_booth';

export type BoardEdge = 'bottom' | 'right' | 'top' | 'left' | 'corner';

export interface BoardSpace {
  id: number;
  label: string;
  subLabel?: string;
  type: SpaceType;
  edge: BoardEdge;
  baseAmount?: number;
  /** SVG polygon points in 1536x1024 coordinate space (drives 3D tile placement & size) */
  polygon: string;
  /** Primary token anchor center in 1536x1024 space */
  center: { x: number; y: number };
  /** Short friendly rule summary for click/hover tooltip */
  description: string;
}

export interface BoothLevelInfo {
  level: 1 | 2 | 3 | 4;
  name: string;
  upgradeCost: number;
  paydayBonus: number;
  description: string;
}

export interface PerkInfo {
  id: PerkId;
  name: string;
  cost: number;
  shortEffect: string;
  description: string;
}

export interface PlayerStats {
  totalWon: number;
  totalLost: number;
  biggestPayday: number;
  goodCards: number;
  badCards: number;
  timesSkipped: number;
}

export interface Player {
  id: string;
  name: string;
  isAI: boolean;
  aiDifficulty: AIDifficulty;
  token: TokenId;
  color: string;
  position: number; // 0..38
  lap: number; // starts at 1
  finishedFinalLap: boolean;
  cash: number;
  boothLevel: 1 | 2 | 3 | 4;
  perks: PerkId[];
  doubleNext: boolean;
  feeWaiver: boolean;
  skipNextTurn: boolean;
  skipReason?: string;
  stats: PlayerStats;
}

export interface MarketCondition {
  id: string;
  title: string;
  weather: 'sunny' | 'breezy' | 'cloudy' | 'festival' | 'drizzle' | 'heatwave';
  description: string;
  paydayBonus: number; // flat bonus/penalty applied on payday spaces
}

export type EventDeckType = 'farm_life' | 'market_mayhem';

export interface EventCardEffect {
  cashDelta?: number;
  doubleNext?: boolean;
  feeWaiver?: boolean;
  skipNextTurn?: boolean;
  weatherProof?: boolean; // blocked if player owns storm_shield
  shiftMarketConditionId?: string;
  moveSteps?: number;
}

export interface EventCardOption {
  label: string;
  description: string;
  requiresCash?: number;
  effect: EventCardEffect;
  resultText: string;
}

export interface EventCard {
  id: string;
  deck: EventDeckType;
  title: string;
  description: string;
  consequenceText: string;
  icon:
    | 'bee'
    | 'rain'
    | 'sun'
    | 'truck'
    | 'news'
    | 'phone'
    | 'crowd'
    | 'jar'
    | 'wind'
    | 'trophy'
    | 'alert'
    | 'sparkle'
    | 'coffee'
    | 'handshake'
    | 'tools';
  effect?: EventCardEffect;
  options?: [EventCardOption, EventCardOption];
}

export interface BuyerGambleOffer {
  id: string;
  buyerName: string;
  headline: string;
  pitch: string;
  safeCash: number;
  riskWinCash: number;
  riskLoseCash: number;
  winThreshold: number; // roll >= winThreshold on 1d6
}

export interface DeliveryWindfall {
  id: string;
  customerName: string;
  destination: string;
  flavorText: string;
  cashPayout: number;
  isBigOrder: boolean;
}

export interface SocialBoostOutcome {
  id: string;
  platform: string;
  title: string;
  description: string;
  instantCash: number;
  grantsDoubleNext: boolean;
}

export interface MarketBreakOutcome {
  id: string;
  title: string;
  description: string;
  cashBonus: number;
  grantsFeeWaiver?: boolean;
}

export interface LuckyFindOutcome {
  id: string;
  title: string;
  description: string;
  cashBonus: number;
  grantsDoubleNext?: boolean;
  grantsFeeWaiver?: boolean;
}

export type TurnPhase =
  | 'WAITING_TO_ROLL'
  | 'ROLLING_DICE'
  | 'MOVING_TOKEN'
  | 'RESOLVING_SPACE'
  | 'TURN_COMPLETE';

export interface ActiveSpaceModalState {
  space: BoardSpace;
  eventCard?: EventCard;
  buyerOffer?: BuyerGambleOffer;
  deliveryOrder?: DeliveryWindfall;
  socialOutcome?: SocialBoostOutcome;
  breakOutcome?: MarketBreakOutcome;
  luckyFind?: LuckyFindOutcome;
  rushBonus?: number;
  feeWaived?: boolean;
  startBonus?: number;
  closeSummary?: {
    bonus: number;
    lap: number;
    isFinalLapTrigger: boolean;
  };
  aiSummary?: string;
  /** Optional result line after player clicks a button such as Buyer Gamble roll */
  resolvedBanner?: string;
}

export interface FloatingFeedback {
  id: string;
  text: string;
  kind: 'gain' | 'loss' | 'info';
  spaceId: number;
}

export interface LogEntry {
  id: string;
  round: number;
  playerName: string;
  playerColor: string;
  message: string;
  amountDelta?: number;
}

export interface GameConfig {
  mode: GameModeId;
  targetLaps: number;
  startingCash: number;
  players: Array<{
    name: string;
    isAI: boolean;
    aiDifficulty: AIDifficulty;
    token: TokenId;
    color: string;
  }>;
}

export interface GameState {
  screen: AppScreen;
  config: GameConfig;
  players: Player[];
  currentPlayerIndex: number;
  round: number;
  turnPhase: TurnPhase;
  dice: [number, number];
  isRolling: boolean;
  currentCondition: MarketCondition;
  activeModal: ActiveSpaceModalState | null;
  farmLifeDeckOrder: string[];
  farmLifeDeckCursor: number;
  mayhemDeckOrder: string[];
  mayhemDeckCursor: number;
  finalRoundTriggered: boolean;
  turnNotification: string;
  logs: LogEntry[];
  lastSavedAt: number;
}
