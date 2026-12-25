import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Award,
  Check,
  CloudRain,
  Coffee,
  Dices,
  Handshake,
  Maximize2,
  Megaphone,
  Newspaper,
  Receipt,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Truck,
  Users,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { BOOTH_LEVELS, MARKET_FEE_QUIPS, PERK_CATALOG } from '../data/catalog';
import { computePaydayPayout } from '../engine/economy';
import {
  ActiveSpaceModalState,
  EventCard,
  MarketCondition,
  PerkId,
  Player,
} from '../types/game';
import { BoothIllustration, TokenArt } from './TokenArt';
import { CardDiorama3D, LightingMood } from '../three/CardDiorama3D';
import { CardSceneId, getCardSceneMeta, getSceneIdForModal } from '../three/dioramas';

export interface EventResolutionPayload {
  type:
    | 'payday'
    | 'customer_rush'
    | 'delivery'
    | 'lucky_find'
    | 'restock_choice'
    | 'upgrade_booth'
    | 'buy_perk'
    | 'market_fee'
    | 'social_boost'
    | 'buyer_decision'
    | 'event_card'
    | 'market_break'
    | 'setup_choice'
    | 'start_ack'
    | 'market_close_ack'
    | 'skip';
  perkId?: PerkId;
  gamble?: boolean;
  gambleRoll?: number;
  optionIndex?: 0 | 1;
  choice?: 'cash' | 'double' | 'waiver';
}

interface EventModalProps {
  modal: ActiveSpaceModalState;
  player: Player;
  condition: MarketCondition;
  onResolve: (payload: EventResolutionPayload) => void;
  onOpenShowcase3D?: (sceneId: CardSceneId) => void;
  suppress3D?: boolean;
}

const CardIconBadge: React.FC<{ icon: EventCard['icon']; deck: EventCard['deck'] }> = ({
  icon,
  deck,
}) => {
  const bg = deck === 'farm_life' ? 'bg-[#1E6B42] text-[#FFFBF2]' : 'bg-[#7C3AED] text-[#FFFBF2]';
  const cls = 'w-6 h-6';
  const renderIcon = () => {
    switch (icon) {
      case 'rain':
        return <CloudRain className={cls} />;
      case 'sun':
        return <Sun className={cls} />;
      case 'truck':
        return <Truck className={cls} />;
      case 'news':
        return <Newspaper className={cls} />;
      case 'phone':
        return <Smartphone className={cls} />;
      case 'crowd':
        return <Users className={cls} />;
      case 'wind':
        return <Wind className={cls} />;
      case 'trophy':
        return <Award className={cls} />;
      case 'alert':
        return <AlertTriangle className={cls} />;
      case 'coffee':
        return <Coffee className={cls} />;
      case 'handshake':
        return <Handshake className={cls} />;
      case 'tools':
        return <Wrench className={cls} />;
      default:
        return <Sparkles className={cls} />;
    }
  };
  return (
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${bg}`}>
      {renderIcon()}
    </div>
  );
};

export const EventModal: React.FC<EventModalProps> = ({
  modal,
  player,
  condition,
  onResolve,
  onOpenShowcase3D,
  suppress3D = false,
}) => {
  const { space } = modal;
  const [gambleResult, setGambleResult] = useState<{
    roll: number;
    won: boolean;
    payout: number;
  } | null>(null);

  const sceneId = useMemo(() => getSceneIdForModal(modal), [modal]);
  const sceneMeta = useMemo(() => getCardSceneMeta(sceneId), [sceneId]);
  const sceneMood: LightingMood = useMemo(() => {
    if (sceneId === 'storm_weather') return 'squall';
    if (sceneId === 'market_trophy' || sceneId === 'coffee_break') return 'golden';
    return 'morning';
  }, [sceneId]);

  const feeQuip = useMemo(
    () => MARKET_FEE_QUIPS[space.id % MARKET_FEE_QUIPS.length],
    [space.id]
  );

  const paydayQuote = useMemo(() => {
    const base =
      space.type === 'customer_rush'
        ? modal.rushBonus || 75
        : space.type === 'local_delivery' || space.type === 'special_order'
        ? modal.deliveryOrder?.cashPayout || 70
        : space.baseAmount || 50;
    return computePaydayPayout(base, player, condition);
  }, [space, modal.rushBonus, modal.deliveryOrder, player, condition]);

  // Brief AI summary toast modal
  if (player.isAI && modal.aiSummary) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="market-panel rounded-2xl max-w-md w-full overflow-hidden text-center"
        >
          <div
            className="h-32 w-full border-b border-[#E5D4BC]"
            style={{ backgroundColor: sceneMeta.skyColor }}
          >
            {!suppress3D && (
              <CardDiorama3D
                sceneId={sceneId}
                variant="card"
                lightingMood={sceneMood}
                autoRotate
              />
            )}
          </div>
          <div className="p-5">
            <div className="flex justify-center mb-2">
              <TokenArt token={player.token} color={player.color} size={46} />
            </div>
            <p className="text-xs font-semibold text-[#7A624B]">
              {player.name} · {space.label}
            </p>
            <p className="font-display text-lg font-bold text-[#241710] mt-1 leading-snug">
              {modal.aiSummary}
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={space.label}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="market-panel rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3 border-b border-[#E5D4BC] bg-[#F7ECDA] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <TokenArt token={player.token} color={player.color} size={38} className="shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#7A624B] font-medium">
                <span className="truncate">{player.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-[#1E6B42] font-bold">
                  ${player.cash}
                </span>
                {player.doubleNext && (
                  <span className="font-bold text-[#B45309]">· 2x Ready!</span>
                )}
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#241710] truncate">
                {space.label}
              </h2>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#6E5641] shrink-0">
            Lv.{player.boothLevel}
          </span>
        </div>

        {/* Live 3D Card Diorama */}
        <div
          className="relative shrink-0 w-full h-44 sm:h-48 border-b border-[#DFCBB0]"
          style={{ backgroundColor: sceneMeta.skyColor }}
        >
          {!suppress3D && (
            <CardDiorama3D
              sceneId={sceneId}
              variant="card"
              lightingMood={sceneMood}
              autoRotate
            />
          )}
          <div
            className="pointer-events-none absolute bottom-2 left-2.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#FFFBF2]"
            style={{ backgroundColor: 'rgba(36, 23, 16, 0.86)' }}
          >
            {sceneMeta.title}
          </div>
          {onOpenShowcase3D && (
            <button
              type="button"
              onClick={() => onOpenShowcase3D(sceneId)}
              title="Open full-screen 3D scene"
              className="absolute bottom-2 right-2.5 px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#F8D682] hover:text-white inline-flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'rgba(36, 23, 16, 0.88)' }}
            >
              <Maximize2 className="w-3 h-3" />
              3D
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto market-scroll space-y-4">
          {/* === PAYDAY / CUSTOMER RUSH / LOCAL DELIVERY / BIG ORDER === */}
          {(space.type === 'sell_goods' ||
            space.type === 'customer_rush' ||
            space.type === 'local_delivery' ||
            space.type === 'special_order') && (
            <div className="space-y-4 text-center">
              <div>
                <h3 className="font-display text-xl font-bold text-[#14532D]">
                  {space.type === 'customer_rush'
                    ? 'A Huge Crowd Rushes Your Booth!'
                    : modal.deliveryOrder
                    ? modal.deliveryOrder.customerName
                    : 'Easy Market Payday!'}
                </h3>
                <p className="text-sm text-[#4A3525] mt-1 leading-relaxed">
                  {modal.deliveryOrder
                    ? modal.deliveryOrder.flavorText
                    : space.type === 'customer_rush'
                    ? 'Shoppers line up cheering for sweet local honey — cash pours right into the jar!'
                    : 'Happy neighbors stop by your booth and pick up their favorites!'}
                </p>
              </div>

              <div className="rounded-2xl bg-[#EEF7F1] border border-[#BBDAC6] px-5 py-4 space-y-1.5 text-sm">
                <div className="font-mono-num text-3xl font-extrabold text-[#1E6B42]">
                  +${paydayQuote.total}
                </div>
                <div className="text-xs text-[#254B34] flex flex-wrap justify-center gap-x-2 gap-y-0.5">
                  <span>Base ${paydayQuote.base}</span>
                  {paydayQuote.boothBonus > 0 && (
                    <span>+ ${paydayQuote.boothBonus} Booth</span>
                  )}
                  {paydayQuote.cardReaderBonus > 0 && (
                    <span>+ ${paydayQuote.cardReaderBonus} Tap-to-Pay</span>
                  )}
                  {paydayQuote.weatherBonus !== 0 && (
                    <span>
                      {paydayQuote.weatherBonus > 0 ? '+' : ''} ${paydayQuote.weatherBonus} Weather
                    </span>
                  )}
                  {paydayQuote.doubled && (
                    <strong className="text-[#B45309]">× 2x BOOST!</strong>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onResolve({
                    type:
                      space.type === 'customer_rush'
                        ? 'customer_rush'
                        : space.type === 'local_delivery' || space.type === 'special_order'
                        ? 'delivery'
                        : 'payday',
                  })
                }
                className="w-full py-3 rounded-xl font-display font-bold text-base bg-[#1E6B42] text-white hover:bg-[#175534] shadow-sm cursor-pointer"
              >
                Collect +${paydayQuote.total}!
              </button>
            </div>
          )}

          {/* === LUCKY FIND === */}
          {space.type === 'buy_inventory' && modal.luckyFind && (
            <div className="space-y-4 text-center">
              <div>
                <h3 className="font-display text-xl font-bold text-[#14532D]">
                  {modal.luckyFind.title}
                </h3>
                <p className="text-sm text-[#4A3525] mt-1">{modal.luckyFind.description}</p>
              </div>
              <div className="rounded-2xl bg-[#EEF7F1] border border-[#BBDAC6] px-5 py-4 space-y-1">
                <div className="font-mono-num text-3xl font-extrabold text-[#1E6B42]">
                  +${modal.luckyFind.cashBonus}
                </div>
                {modal.luckyFind.grantsDoubleNext && (
                  <div className="text-xs font-bold text-[#B45309]">+ 2x Next Payday Boost!</div>
                )}
                {modal.luckyFind.grantsFeeWaiver && (
                  <div className="text-xs font-bold text-[#2563EB]">+ Free Fee Waiver Voucher!</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onResolve({ type: 'lucky_find' })}
                className="w-full py-3 rounded-xl font-display font-bold text-base bg-[#1E6B42] text-white hover:bg-[#175534] cursor-pointer"
              >
                Awesome — Collect!
              </button>
            </div>
          )}

          {/* === BONUS CRATE (Pick 1 of 2) === */}
          {space.type === 'restock_supplies' && (
            <div className="space-y-3">
              <p className="text-sm text-[#4A3525] text-center">
                Pick one free surprise bonus for your booth!
              </p>
              <button
                type="button"
                onClick={() => onResolve({ type: 'restock_choice', choice: 'cash' })}
                className="w-full p-4 rounded-xl bg-[#EEF7F1] border border-[#A7D4B6] hover:bg-[#E1F3E7] text-left flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="font-display font-bold text-base text-[#14532D]">
                    Instant Cash Envelope
                  </div>
                  <div className="text-xs text-[#254B34]">Add straight to your cash right now</div>
                </div>
                <span className="font-mono-num font-extrabold text-xl text-[#1E6B42]">+$55</span>
              </button>
              <button
                type="button"
                onClick={() => onResolve({ type: 'restock_choice', choice: 'double' })}
                className="w-full p-4 rounded-xl bg-[#FFF6DF] border border-[#E9C86E] hover:bg-[#FDEFC7] text-left flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="font-display font-bold text-base text-[#78350F]">
                    2x Next Payday Boost
                  </div>
                  <div className="text-xs text-[#7C4A10]">Doubles your next green-space payout!</div>
                </div>
                <Zap className="w-7 h-7 text-[#D97706] shrink-0" />
              </button>
            </div>
          )}

          {/* === UPGRADE BOOTH === */}
          {space.type === 'upgrade_booth' && (
            <div className="space-y-3">
              <p className="text-xs text-[#543E2D] text-center">
                Upgrading adds extra bonus cash on <strong>every single payday &amp; rush!</strong>
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {([1, 2, 3, 4] as const).map((lvl) => {
                  const info = BOOTH_LEVELS[lvl];
                  const isCurrent = player.boothLevel === lvl;
                  const isNext = player.boothLevel + 1 === lvl;
                  return (
                    <div
                      key={lvl}
                      className={`rounded-xl p-2.5 border ${
                        isNext
                          ? 'bg-[#FFF7E2] border-[#D98A16] ring-2 ring-[#F2B705]/40'
                          : isCurrent
                          ? 'bg-[#EEF7F1] border-[#1E6B42]'
                          : 'bg-white border-[#E6D7C0] opacity-75'
                      }`}
                    >
                      <BoothIllustration level={lvl} accentColor={player.color} className="w-full h-16" />
                      <div className="mt-1.5 flex items-baseline justify-between gap-1 text-xs">
                        <span className="font-display font-bold text-[#241710] truncate">
                          Lv.{lvl} {info.name}
                        </span>
                        <span className="font-mono-num font-bold text-[#1E6B42] shrink-0">
                          {lvl === 1 ? 'Start' : `$${info.upgradeCost}`}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-[#B45309] mt-0.5">
                        +${info.paydayBonus} / payday
                      </div>
                    </div>
                  );
                })}
              </div>

              {player.boothLevel < 4 ? (
                (() => {
                  const next = BOOTH_LEVELS[(player.boothLevel + 1) as 2 | 3 | 4];
                  const canAfford = player.cash >= next.upgradeCost;
                  return (
                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onResolve({ type: 'skip' })}
                        className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#5C4430] hover:bg-[#EFE2CE] cursor-pointer"
                      >
                        Not Now
                      </button>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onResolve({ type: 'upgrade_booth' })}
                        className="px-5 py-2.5 rounded-xl text-sm font-bold bg-[#D97706] text-white hover:bg-[#B45309] disabled:opacity-40 cursor-pointer"
                      >
                        {canAfford ? `Upgrade (-$${next.upgradeCost})` : `Need $${next.upgradeCost}`}
                      </button>
                    </div>
                  );
                })()
              ) : (
                <button
                  type="button"
                  onClick={() => onResolve({ type: 'skip' })}
                  className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#1E6B42] text-white cursor-pointer"
                >
                  Max Level Reached — Nice!
                </button>
              )}
            </div>
          )}

          {/* === LUCKY GEAR PERKS === */}
          {space.type === 'equipment_upgrade' && (
            <div className="space-y-2.5">
              {PERK_CATALOG.map((perk) => {
                const owned = player.perks.includes(perk.id);
                const canAfford = player.cash >= perk.cost;
                return (
                  <div
                    key={perk.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                      owned ? 'bg-[#EEF7F1] border-[#BBDAC6]' : 'bg-white border-[#E6D7C0]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#241710]">
                        {perk.name}{' '}
                        <span className="text-xs text-[#1E6B42]">· {perk.shortEffect}</span>
                      </div>
                      <p className="text-xs text-[#6E5641] mt-0.5">{perk.description}</p>
                    </div>
                    {owned ? (
                      <span className="text-xs font-bold text-[#1E6B42] flex items-center gap-1 shrink-0">
                        <Check className="w-4 h-4" /> Owned
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onResolve({ type: 'buy_perk', perkId: perk.id })}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:opacity-40 cursor-pointer shrink-0"
                      >
                        Buy ${perk.cost}
                      </button>
                    )}
                  </div>
                );
              })}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => onResolve({ type: 'skip' })}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#5C4430] hover:bg-[#EFE2CE] cursor-pointer"
                >
                  Skip Gear
                </button>
              </div>
            </div>
          )}

          {/* === MARKET FEE -$50 === */}
          {space.type === 'market_fee' && (
            <div className="space-y-4">
              <div className="relative mx-auto max-w-sm rounded-xl bg-white border-2 border-dashed border-[#CDB99C] p-5">
                <div className="flex items-center justify-between border-b border-[#E6D7C0] pb-2.5">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-[#C73A2B]" />
                    <span className="font-display font-bold text-base text-[#241710]">
                      Market Fee Receipt
                    </span>
                  </div>
                  <span className="font-mono-num text-xs text-[#7A624B]">#JF-{space.id}</span>
                </div>
                <div className="py-3 flex justify-between items-baseline font-bold text-sm">
                  <span className="text-[#5C4430]">Booth Permit Fee</span>
                  <span
                    className={`font-mono-num text-2xl ${
                      modal.feeWaived ? 'text-[#1E6B42] line-through' : 'text-[#C73A2B]'
                    }`}
                  >
                    -$50
                  </span>
                </div>
                <div
                  className={`inline-block px-3 py-1 rounded border-2 font-display font-extrabold text-xs tracking-wider ${
                    modal.feeWaived
                      ? 'border-[#1E6B42] text-[#1E6B42] bg-[#EEF7F1]'
                      : 'border-[#C73A2B] text-[#C73A2B] bg-[#FDECEA]'
                  }`}
                >
                  {modal.feeWaived ? 'WAIVED FREE!' : 'DUE -$50'}
                </div>
              </div>
              <p className="text-sm text-center text-[#543E2D]">
                {modal.feeWaived ? 'Your Fee Waiver voucher covered this fee completely!' : feeQuip}
              </p>
              <button
                type="button"
                onClick={() => onResolve({ type: 'market_fee' })}
                className={`w-full py-3 rounded-xl text-sm font-bold text-white cursor-pointer ${
                  modal.feeWaived
                    ? 'bg-[#1E6B42] hover:bg-[#175534]'
                    : 'bg-[#C73A2B] hover:bg-[#A62E22]'
                }`}
              >
                {modal.feeWaived ? 'Use Voucher & Continue' : 'Pay $50 Market Fee'}
              </button>
            </div>
          )}

          {/* === VIRAL SOCIAL BOOST === */}
          {space.type === 'social_media_boost' && modal.socialOutcome && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 space-y-2 text-center">
                <div className="w-11 h-11 rounded-xl bg-[#059669] text-white flex items-center justify-center mx-auto">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div className="text-xs font-semibold text-[#047857]">
                  {modal.socialOutcome.platform}
                </div>
                <h3 className="font-display text-lg font-bold text-[#064E3B]">
                  {modal.socialOutcome.title}
                </h3>
                <p className="text-sm text-[#1F4A3B]">{modal.socialOutcome.description}</p>
                <div className="font-mono-num text-xl font-extrabold text-[#059669] pt-1">
                  +${modal.socialOutcome.instantCash} + 2x Next Payday!
                </div>
              </div>
              <button
                type="button"
                onClick={() => onResolve({ type: 'social_boost' })}
                className="w-full py-3 rounded-xl text-sm font-bold bg-[#059669] text-white hover:bg-[#047857] cursor-pointer"
              >
                Ride the Viral Wave!
              </button>
            </div>
          )}

          {/* === MEET A BUYER (Safe Cash vs Die Roll Gamble!) === */}
          {space.type === 'meet_a_buyer' && modal.buyerOffer && (() => {
            const offer = modal.buyerOffer;
            if (gambleResult) {
              return (
                <div className="space-y-4 text-center">
                  <div className="text-xs font-bold uppercase tracking-wide text-[#7A624B]">
                    You Rolled a {gambleResult.roll}!
                  </div>
                  <h3
                    className={`font-display text-2xl font-bold ${
                      gambleResult.won ? 'text-[#1E6B42]' : 'text-[#B45309]'
                    }`}
                  >
                    {gambleResult.won ? 'Deal Closed — Jackpot!' : 'Tough Crowd — Small Order'}
                  </h3>
                  <div
                    className={`font-mono-num text-3xl font-extrabold ${
                      gambleResult.won ? 'text-[#1E6B42]' : 'text-[#D97706]'
                    }`}
                  >
                    +${gambleResult.payout}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onResolve({
                        type: 'buyer_decision',
                        gamble: true,
                        gambleRoll: gambleResult.roll,
                      })
                    }
                    className="w-full py-3 rounded-xl text-sm font-bold bg-[#1E6B42] text-white hover:bg-[#175534] cursor-pointer"
                  >
                    Collect +${gambleResult.payout}!
                  </button>
                </div>
              );
            }
            return (
              <div className="space-y-3.5">
                <div className="text-center">
                  <div className="text-xs font-semibold text-[#B45309]">{offer.buyerName}</div>
                  <h3 className="font-display text-lg font-bold text-[#241710]">
                    {offer.headline}
                  </h3>
                  <p className="text-sm text-[#4A3525] italic mt-1">{offer.pitch}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onResolve({ type: 'buyer_decision', gamble: false })}
                    className="p-3.5 rounded-xl bg-[#EEF7F1] border border-[#A7D4B6] hover:bg-[#DFF2E5] text-center cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#14532D]">Play It Safe</div>
                    <div className="font-mono-num text-2xl font-extrabold text-[#1E6B42] mt-0.5">
                      +${offer.safeCash}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const roll = 1 + Math.floor(Math.random() * 6);
                      const won = roll >= offer.winThreshold;
                      setGambleResult({
                        roll,
                        won,
                        payout: won ? offer.riskWinCash : offer.riskLoseCash,
                      });
                    }}
                    className="p-3.5 rounded-xl bg-[#FFF6DF] border border-[#E9C86E] hover:bg-[#FDEFC7] text-center cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#78350F] inline-flex items-center gap-1">
                      <Dices className="w-3.5 h-3.5" />
                      Roll {offer.winThreshold}+
                    </div>
                    <div className="font-mono-num text-2xl font-extrabold text-[#D97706] mt-0.5">
                      ${offer.riskWinCash} / ${offer.riskLoseCash}
                    </div>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* === FARM LIFE & MARKET MAYHEM CARDS === */}
          {(space.type === 'farm_life_event' || space.type === 'market_mayhem') &&
            modal.eventCard && (() => {
              const card = modal.eventCard;
              const isWeatherBlocked =
                Boolean(card.effect?.weatherProof) &&
                player.perks.includes('storm_shield') &&
                (card.effect?.cashDelta || 0) < 0;
              const rawDelta = card.effect?.cashDelta ?? 0;
              const luckyBonus =
                rawDelta > 0 && player.perks.includes('lucky_charm') ? 25 : 0;
              const effectiveDelta = isWeatherBlocked ? 0 : rawDelta + luckyBonus;

              return (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CardIconBadge icon={card.icon} deck={card.deck} />
                    <div className="min-w-0">
                      <span
                        className={`text-xs font-bold ${
                          card.deck === 'farm_life' ? 'text-[#1E6B42]' : 'text-[#7C3AED]'
                        }`}
                      >
                        {card.deck === 'farm_life' ? 'Farm Life Card' : 'Market Mayhem Card'}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#241710]">
                        {card.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#3E2C1E] leading-relaxed">{card.description}</p>

                  {card.options ? (
                    <div className="space-y-2.5">
                      {card.options.map((opt, idx) => {
                        const disabled = Boolean(
                          opt.requiresCash && player.cash < opt.requiresCash
                        );
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={disabled}
                            onClick={() =>
                              onResolve({ type: 'event_card', optionIndex: idx as 0 | 1 })
                            }
                            className="w-full p-3.5 rounded-xl bg-white border border-[#DECBAE] hover:bg-[#FFF7E2] hover:border-[#D98A16] disabled:opacity-45 text-left cursor-pointer"
                          >
                            <div className="font-bold text-sm text-[#241710]">{opt.label}</div>
                            <div className="text-xs text-[#6E5641] mt-0.5">{opt.description}</div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <>
                      <div
                        className={`rounded-xl px-4 py-3 text-center border ${
                          isWeatherBlocked
                            ? 'bg-[#EBF3FE] border-[#93C5FD] text-[#1E3A8A]'
                            : effectiveDelta < 0 || card.effect?.skipNextTurn
                            ? 'bg-[#FDECEA] border-[#F3B8B2] text-[#7F1D1D]'
                            : 'bg-[#EEF7F1] border-[#BBDAC6] text-[#14532D]'
                        }`}
                      >
                        {isWeatherBlocked ? (
                          <div className="text-sm font-bold inline-flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4" />
                            Storm Shield blocked this loss! ($0)
                          </div>
                        ) : (
                          <div className="text-sm font-bold">
                            {card.consequenceText}
                            {luckyBonus > 0 && (
                              <span className="block text-xs text-[#B45309] mt-0.5">
                                +$25 Lucky Charm Bonus included!
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onResolve({ type: 'event_card' })}
                        className={`w-full py-3 rounded-xl text-sm font-bold text-white cursor-pointer ${
                          card.deck === 'farm_life'
                            ? 'bg-[#1E6B42] hover:bg-[#175534]'
                            : 'bg-[#7C3AED] hover:bg-[#6D28D9]'
                        }`}
                      >
                        {effectiveDelta > 0
                          ? `Collect +$${effectiveDelta}!`
                          : effectiveDelta < 0
                          ? `Pay $${Math.abs(effectiveDelta)}`
                          : 'Okay — Continue!'}
                      </button>
                    </>
                  )}
                </div>
              );
            })()}

          {/* === MARKET BREAK === */}
          {space.type === 'market_break' && modal.breakOutcome && (
            <div className="space-y-4 text-center">
              <Coffee className="w-10 h-10 text-[#8A2E25] mx-auto" />
              <div>
                <h3 className="font-display text-xl font-bold text-[#241710]">
                  {modal.breakOutcome.title}
                </h3>
                <p className="text-sm text-[#4A3525] mt-1">{modal.breakOutcome.description}</p>
              </div>
              <div className="rounded-xl bg-[#EEF7F1] border border-[#BBDAC6] px-4 py-3 font-mono-num text-2xl font-extrabold text-[#1E6B42]">
                +${modal.breakOutcome.cashBonus}
                {modal.breakOutcome.grantsFeeWaiver && (
                  <span className="block font-sans text-xs font-bold text-[#2563EB] mt-0.5">
                    + Free Fee Waiver Voucher!
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onResolve({ type: 'market_break' })}
                className="w-full py-3 rounded-xl text-sm font-bold bg-[#1E6B42] text-white hover:bg-[#175534] cursor-pointer"
              >
                Refreshed — Back to Market!
              </button>
            </div>
          )}

          {/* === SET UP YOUR BOOTH (Pick 1 of 3 simple free perks!) === */}
          {space.type === 'setup_booth' && (
            <div className="space-y-2.5">
              <p className="text-sm text-[#4A3525] text-center">
                Pick one free booth boost for your next stretch!
              </p>
              <button
                type="button"
                onClick={() => onResolve({ type: 'setup_choice', choice: 'cash' })}
                className="w-full p-3.5 rounded-xl bg-[#EEF7F1] border border-[#A7D4B6] hover:bg-[#E0F2E6] flex justify-between items-center cursor-pointer"
              >
                <span className="font-display font-bold text-sm text-[#14532D]">Quick Cash Tip</span>
                <span className="font-mono-num font-extrabold text-lg text-[#1E6B42]">+$50</span>
              </button>
              <button
                type="button"
                onClick={() => onResolve({ type: 'setup_choice', choice: 'double' })}
                className="w-full p-3.5 rounded-xl bg-[#FFF6DF] border border-[#E9C86E] hover:bg-[#FDEFC7] flex justify-between items-center cursor-pointer"
              >
                <span className="font-display font-bold text-sm text-[#78350F]">2x Next Payday</span>
                <span className="text-xs font-bold text-[#B45309]">DOUBLE!</span>
              </button>
              <button
                type="button"
                onClick={() => onResolve({ type: 'setup_choice', choice: 'waiver' })}
                className="w-full p-3.5 rounded-xl bg-[#EBF3FE] border border-[#93C5FD] hover:bg-[#DBEAFE] flex justify-between items-center cursor-pointer"
              >
                <span className="font-display font-bold text-sm text-[#1E3A8A]">Fee Waiver Voucher</span>
                <span className="text-xs font-bold text-[#1D4ED8]">Skip next -$50</span>
              </button>
            </div>
          )}

          {/* === START LANDING BONUS === */}
          {space.type === 'start' && (
            <div className="space-y-4 text-center">
              <h3 className="font-display text-xl font-bold text-[#1E6B42]">
                Landed Right on START!
              </h3>
              <p className="text-sm text-[#4A3525]">
                Bonus payday for hitting the corner square directly!
              </p>
              <div className="font-mono-num text-3xl font-extrabold text-[#1E6B42]">
                +${modal.startBonus ?? 50}
              </div>
              <button
                type="button"
                onClick={() => onResolve({ type: 'start_ack' })}
                className="w-full py-3 rounded-xl text-sm font-bold bg-[#1E6B42] text-white cursor-pointer"
              >
                Collect Bonus!
              </button>
            </div>
          )}

          {/* === MARKET CLOSE === */}
          {space.type === 'market_close' && modal.closeSummary && (
            <div className="space-y-4 text-center">
              <Award className="w-10 h-10 text-[#D97706] mx-auto" />
              <h3 className="font-display text-xl font-bold text-[#241710]">
                Market Close Showcase!
              </h3>
              <p className="text-sm text-[#4A3525]">
                {modal.closeSummary.isFinalLapTrigger
                  ? 'Final lap bonus! Highest cash when everyone finishes takes the crown!'
                  : `Lap ${modal.closeSummary.lap} checkpoint reward!`}
              </p>
              <div className="font-mono-num text-3xl font-extrabold text-[#1E6B42]">
                +${modal.closeSummary.bonus}
              </div>
              <button
                type="button"
                onClick={() => onResolve({ type: 'market_close_ack' })}
                className="w-full py-3 rounded-xl text-sm font-bold bg-[#D97706] text-white hover:bg-[#B45309] cursor-pointer"
              >
                Collect &amp; Keep Rolling!
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
