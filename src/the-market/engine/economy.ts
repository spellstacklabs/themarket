import { BOOTH_LEVELS } from '../data/catalog';
import { MarketCondition, Player } from '../types/game';

/**
 * Simplified Jessica Farms economy:
 * NO inventory math — just cash, booth payday bonuses, perks, and 2x boosts!
 * Highest Cash at the end wins!
 */
export function computePaydayPayout(
  baseAmount: number,
  player: Player,
  condition: MarketCondition
): {
  base: number;
  boothBonus: number;
  cardReaderBonus: number;
  weatherBonus: number;
  doubled: boolean;
  total: number;
} {
  const boothBonus = BOOTH_LEVELS[player.boothLevel].paydayBonus;
  const cardReaderBonus = player.perks.includes('card_reader') ? 20 : 0;
  const weatherBonus = condition.paydayBonus;
  const raw = Math.max(15, baseAmount + boothBonus + cardReaderBonus + weatherBonus);
  const doubled = player.doubleNext;
  const total = doubled ? raw * 2 : raw;
  return {
    base: baseAmount,
    boothBonus,
    cardReaderBonus,
    weatherBonus,
    doubled,
    total,
  };
}

export function sortPlayersByRank(players: Player[]): Player[] {
  return [...players].sort((a, b) => {
    if (b.cash !== a.cash) return b.cash - a.cash;
    if (b.boothLevel !== a.boothLevel) return b.boothLevel - a.boothLevel;
    return b.stats.totalWon - a.stats.totalWon;
  });
}

export interface AwardBadge {
  title: string;
  playerName: string;
  playerColor: string;
  detail: string;
}

export function computeFinalAwards(players: Player[]): AwardBadge[] {
  if (players.length === 0) return [];
  const awards: AwardBadge[] = [];

  const biggest = [...players].sort((a, b) => b.stats.biggestPayday - a.stats.biggestPayday)[0];
  if (biggest && biggest.stats.biggestPayday > 0) {
    awards.push({
      title: 'Biggest Payday',
      playerName: biggest.name,
      playerColor: biggest.color,
      detail: `+$${biggest.stats.biggestPayday} in a single turn`,
    });
  }

  const lucky = [...players].sort((a, b) => b.stats.goodCards - a.stats.goodCards)[0];
  if (lucky && lucky.stats.goodCards > 0) {
    awards.push({
      title: 'Lucky Duck',
      playerName: lucky.name,
      playerColor: lucky.color,
      detail: `${lucky.stats.goodCards} lucky wins`,
    });
  }

  const bestBooth = [...players].sort(
    (a, b) => b.boothLevel - a.boothLevel || b.perks.length - a.perks.length
  )[0];
  if (bestBooth) {
    awards.push({
      title: 'Showstopper Booth',
      playerName: bestBooth.name,
      playerColor: bestBooth.color,
      detail: `Lv.${bestBooth.boothLevel} ${BOOTH_LEVELS[bestBooth.boothLevel].name}`,
    });
  }

  const chaotic = [...players].sort(
    (a, b) => b.stats.badCards + b.stats.totalLost - (a.stats.badCards + a.stats.totalLost)
  )[0];
  if (chaotic && (chaotic.stats.badCards > 0 || chaotic.stats.totalLost > 0)) {
    awards.push({
      title: 'Wildest Saturday',
      playerName: chaotic.name,
      playerColor: chaotic.color,
      detail: `Survived -$${chaotic.stats.totalLost} in twists`,
    });
  }

  return awards;
}
