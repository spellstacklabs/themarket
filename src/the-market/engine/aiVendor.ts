import { BOOTH_LEVELS, PERK_CATALOG } from '../data/catalog';
import { ActiveSpaceModalState, PerkId, Player } from '../types/game';

/**
 * Simple, smart, fun AI decisions for the streamlined board game.
 */
export function aiShouldUpgradeBooth(player: Player): boolean {
  if (player.boothLevel >= 4) return false;
  const nextLvl = (player.boothLevel + 1) as 2 | 3 | 4;
  const cost = BOOTH_LEVELS[nextLvl].upgradeCost;
  const reserve = player.aiDifficulty === 'hard' ? 40 : 60;
  return player.cash >= cost + reserve;
}

export function aiChoosePerk(player: Player): PerkId | null {
  const unowned = PERK_CATALOG.filter(
    (p) => !player.perks.includes(p.id) && player.cash >= p.cost + 40
  );
  if (unowned.length === 0) return null;
  if (player.aiDifficulty === 'easy') return Math.random() > 0.45 ? unowned[0].id : null;
  // Prefer card reader first, then storm shield, then lucky charm
  const pref: PerkId[] = ['card_reader', 'storm_shield', 'lucky_charm'];
  for (const id of pref) {
    if (unowned.some((u) => u.id === id)) return id;
  }
  return unowned[0].id;
}

export function aiShouldGambleBuyer(player: Player): boolean {
  if (player.aiDifficulty === 'easy') return Math.random() > 0.4;
  if (player.aiDifficulty === 'hard') return player.cash >= 120;
  return Math.random() > 0.45;
}

export function aiChooseSetupOrRestock(
  _player: Player,
  modal: ActiveSpaceModalState
): 'cash' | 'double' | 'waiver' {
  if (modal.space.type === 'restock_supplies') {
    return Math.random() > 0.45 ? 'double' : 'cash';
  }
  const r = Math.random();
  if (r < 0.4) return 'cash';
  if (r < 0.75) return 'double';
  return 'waiver';
}

export function aiChooseEventOption(player: Player, modal: ActiveSpaceModalState): 0 | 1 {
  const opts = modal.eventCard?.options;
  if (!opts) return 0;
  const can0 = !opts[0].requiresCash || player.cash >= opts[0].requiresCash;
  if (!can0) return 1;
  const d0 = opts[0].effect.cashDelta ?? 0;
  const d1 = opts[1].effect.cashDelta ?? 0;
  if (d0 >= d1) return 0;
  return opts[0].effect.doubleNext ? 0 : 1;
}
