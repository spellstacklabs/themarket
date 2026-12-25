import * as THREE from 'three';
import { BOARD_HEIGHT, BOARD_SPACES, BOARD_WIDTH } from '../data/boardSpaces';
import { BoardSpace, SpaceType, TokenId } from '../types/game';
import { TextureBundle } from './textures';

/**
 * 1 world unit = 100 pixels on the 1536x1024 official board artwork.
 * Total playable artwork plane: 15.36 x 10.24 units centered at (0, 0, 0).
 */
export const WORLD_SCALE = 0.01;
export const BOARD_WORLD_W = BOARD_WIDTH * WORLD_SCALE; // 15.36
export const BOARD_WORLD_D = BOARD_HEIGHT * WORLD_SCALE; // 10.24
export const TILE_HEIGHT = 0.34;
export const BOARD_SURFACE_Y = 0.14;

export interface TileWorldRect {
  x: number;
  z: number;
  w: number;
  d: number;
}

export function pixelToWorld(px: number, py: number): { x: number; z: number } {
  return {
    x: (px - BOARD_WIDTH * 0.5) * WORLD_SCALE,
    z: (py - BOARD_HEIGHT * 0.5) * WORLD_SCALE,
  };
}

export function getTileWorldRect(space: BoardSpace): TileWorldRect {
  const pts = space.polygon
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [sx, sy] = pair.split(',').map(Number);
      return pixelToWorld(sx, sy);
    });
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  // Slight inset so crisp dark walnut bevel gaps show between neighboring 3D tiles
  const inset = 0.04;
  return {
    x: (minX + maxX) * 0.5,
    z: (minZ + maxZ) * 0.5,
    w: Math.max(0.45, maxX - minX - inset),
    d: Math.max(0.42, maxZ - minZ - inset),
  };
}

export function getSpaceAnchorWorld(spaceId: number): THREE.Vector3 {
  const sp = BOARD_SPACES[((spaceId % BOARD_SPACES.length) + BOARD_SPACES.length) % BOARD_SPACES.length];
  const rect = getTileWorldRect(sp);
  return new THREE.Vector3(rect.x, TILE_HEIGHT, rect.z);
}

export interface TileOrientation {
  rotY: number;
  localW: number;
  localD: number;
  cornerArtAngle: number;
}

/**
 * Computes exact outward-facing Y rotation for every perimeter edge so all 39 cards
 * face players seated around the outside of the board.
 * Corners keep flush physical boxes while angling their artwork 45° outward.
 */
export function getTileOrientation(space: BoardSpace, rect: TileWorldRect): TileOrientation {
  switch (space.edge) {
    case 'bottom':
      return { rotY: 0, localW: rect.w, localD: rect.d, cornerArtAngle: 0 };
    case 'right':
      return { rotY: Math.PI / 2, localW: rect.d, localD: rect.w, cornerArtAngle: 0 };
    case 'top':
      return { rotY: Math.PI, localW: rect.w, localD: rect.d, cornerArtAngle: 0 };
    case 'left':
      return { rotY: -Math.PI / 2, localW: rect.d, localD: rect.w, cornerArtAngle: 0 };
    case 'corner':
    default: {
      // Bottom-left START (0), Bottom-right Close (10), Top-right Break (20), Top-left Setup (30)
      let cornerArtAngle = 0;
      if (space.id === 0) cornerArtAngle = Math.PI / 4;
      else if (space.id === 10) cornerArtAngle = -Math.PI / 4;
      else if (space.id === 20) cornerArtAngle = (-3 * Math.PI) / 4;
      else if (space.id === 30) cornerArtAngle = (3 * Math.PI) / 4;
      return { rotY: 0, localW: rect.w, localD: rect.d, cornerArtAngle };
    }
  }
}

interface SpacePalette {
  topBg: string;
  bgInner: string;
  stripe: string;
  side: string;
  bezel: number;
  badgeBg: string;
  badgeText: string;
  textColor: string;
}

export function getSpacePalette(type: SpaceType): SpacePalette {
  switch (type) {
    case 'start':
      return {
        topBg: '#FCD34D',
        bgInner: '#FFF8DC',
        stripe: '#DC2626',
        side: '#B45309',
        bezel: 0xf4c032,
        badgeBg: '#1E6B42',
        badgeText: '#FFFFFF',
        textColor: '#241710',
      };
    case 'market_close':
      return {
        topBg: '#F9D678',
        bgInner: '#FFF8DF',
        stripe: '#B45309',
        side: '#8A4412',
        bezel: 0xf4c032,
        badgeBg: '#241710',
        badgeText: '#FDE68A',
        textColor: '#241710',
      };
    case 'market_break':
      return {
        topBg: '#B9382C',
        bgInner: '#F9E5DE',
        stripe: '#7F1D1D',
        side: '#7C231A',
        bezel: 0xe6b438,
        badgeBg: '#241710',
        badgeText: '#FDE68A',
        textColor: '#4A1510',
      };
    case 'setup_booth':
      return {
        topBg: '#1E6B42',
        bgInner: '#E5F5EB',
        stripe: '#14532D',
        side: '#144D2E',
        bezel: 0xe6b438,
        badgeBg: '#F2B705',
        badgeText: '#241710',
        textColor: '#0F3B24',
      };
    case 'sell_goods':
      return {
        topBg: '#BCE6C9',
        bgInner: '#F2FBF5',
        stripe: '#1E6B42',
        side: '#165232',
        bezel: 0xe6b438,
        badgeBg: '#1E6B42',
        badgeText: '#FFFFFF',
        textColor: '#123823',
      };
    case 'local_delivery':
      return {
        topBg: '#B8DCFA',
        bgInner: '#EEF7FF',
        stripe: '#2563EB',
        side: '#1D4ED8',
        bezel: 0x93c5fd,
        badgeBg: '#1D4ED8',
        badgeText: '#FFFFFF',
        textColor: '#1E3A8A',
      };
    case 'special_order':
      return {
        topBg: '#D8F1DF',
        bgInner: '#F4FCF6',
        stripe: '#059669',
        side: '#047857',
        bezel: 0xe6b438,
        badgeBg: '#047857',
        badgeText: '#FFFFFF',
        textColor: '#064E3B',
      };
    case 'buy_inventory':
    case 'restock_supplies':
      return {
        topBg: '#FDE3A7',
        bgInner: '#FFF8E8',
        stripe: '#D97706',
        side: '#A85609',
        bezel: 0xe6b438,
        badgeBg: '#B45309',
        badgeText: '#FFFFFF',
        textColor: '#4A2506',
      };
    case 'customer_rush':
      return {
        topBg: '#FBC2CC',
        bgInner: '#FFF0F3',
        stripe: '#BE185D',
        side: '#9D174D',
        bezel: 0xf9a8d4,
        badgeBg: '#BE185D',
        badgeText: '#FFFFFF',
        textColor: '#500724',
      };
    case 'social_media_boost':
      return {
        topBg: '#A7F3D0',
        bgInner: '#ECFDF5',
        stripe: '#059669',
        side: '#047857',
        bezel: 0x34d399,
        badgeBg: '#059669',
        badgeText: '#FFFFFF',
        textColor: '#064E3B',
      };
    case 'market_fee':
      return {
        topBg: '#FECACA',
        bgInner: '#FEF2F2',
        stripe: '#C73A2B',
        side: '#991B1B',
        bezel: 0xf87171,
        badgeBg: '#B91C1C',
        badgeText: '#FFFFFF',
        textColor: '#5B140E',
      };
    case 'farm_life_event':
      return {
        topBg: '#FDE6B8',
        bgInner: '#FFF9EC',
        stripe: '#B91C1C',
        side: '#991B1B',
        bezel: 0xe6b438,
        badgeBg: '#1E6B42',
        badgeText: '#FFFFFF',
        textColor: '#3B1810',
      };
    case 'market_mayhem':
      return {
        topBg: '#DDD6FE',
        bgInner: '#F5F3FF',
        stripe: '#7C3AED',
        side: '#5B21B6',
        bezel: 0xc4b5fd,
        badgeBg: '#6D28D9',
        badgeText: '#FFFFFF',
        textColor: '#2E1065',
      };
    case 'upgrade_booth':
      return {
        topBg: '#CBE5F8',
        bgInner: '#F0F9FF',
        stripe: '#C73A2B',
        side: '#9F2B20',
        bezel: 0xe6b438,
        badgeBg: '#B45309',
        badgeText: '#FFFFFF',
        textColor: '#1E293B',
      };
    case 'equipment_upgrade':
      return {
        topBg: '#CBD5E1',
        bgInner: '#F1F5F9',
        stripe: '#334155',
        side: '#1E293B',
        bezel: 0x94a3b8,
        badgeBg: '#2563EB',
        badgeText: '#FFFFFF',
        textColor: '#0F172A',
      };
    case 'meet_a_buyer':
    default:
      return {
        topBg: '#FEF0B8',
        bgInner: '#FFFBF0',
        stripe: '#CA8A04',
        side: '#92600A',
        bezel: 0xf4c032,
        badgeBg: '#1D4ED8',
        badgeText: '#FFFFFF',
        textColor: '#422006',
      };
  }
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function toColorTex(canvas: HTMLCanvasElement, maxAniso: number, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAniso));
  if (rx !== 1 || ry !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws charming bold-outlined cartoon illustrations matching the official
 * Jessica Farms board artwork directly onto each 3D card tile!
 */
function drawSpaceIllustration(
  ctx: CanvasRenderingContext2D,
  type: SpaceType,
  cx: number,
  cy: number,
  s: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const ink = '#241710';

  switch (type) {
    case 'sell_goods': {
      // Golden Honey Jar + dripping lid + coins
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-28, -22, 56, 58, 16);
      ctx.fill();
      ctx.stroke();
      // Cream label
      ctx.fillStyle = '#FFF8E1';
      ctx.beginPath();
      ctx.roundRect(-22, -4, 44, 24, 5);
      ctx.fill();
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Label stripes
      ctx.fillStyle = '#1E6B42';
      ctx.fillRect(-13, 3, 26, 4);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-10, 11, 20, 3);
      // Golden lid + highlight
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-22, -35, 44, 15, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.roundRect(-19, -15, 9, 28, 4);
      ctx.fill();
      // Gold coin sparkles
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(34, 18, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 34, 19);
      break;
    }
    case 'customer_rush': {
      // Three cheerful shoppers rushing forward (matches board's iconic pink trio!)
      const drawPerson = (px: number, py: number, sc: number, shirt: string) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(sc, sc);
        ctx.fillStyle = shirt;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 26, 22, Math.PI, 0);
        ctx.lineTo(22, 36);
        ctx.lineTo(-22, 36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#241710';
        ctx.beginPath();
        ctx.arc(0, -8, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawPerson(-30, 4, 0.85, '#3B232B');
      drawPerson(30, 4, 0.85, '#3B232B');
      drawPerson(0, 0, 1.05, '#1F1419');
      // Burst rays overhead
      ctx.strokeStyle = '#BE185D';
      ctx.lineWidth = 4;
      [[-24, -36, -34, -46], [0, -40, 0, -52], [24, -36, 34, -46]].forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });
      break;
    }
    case 'local_delivery': {
      // Iconic blue delivery truck
      ctx.fillStyle = '#3B82F6';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-48, -22, 62, 42, 6);
      ctx.fill();
      ctx.stroke();
      // Cab
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.roundRect(12, -10, 34, 30, [4, 12, 4, 4]);
      ctx.fill();
      ctx.stroke();
      // Window
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.roundRect(19, -5, 20, 14, 3);
      ctx.fill();
      ctx.stroke();
      // Mini honey stripe on box
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(-38, -8, 40, 12);
      // Wheels
      [-26, 26].forEach((wx) => {
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(wx, 22, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.arc(wx, 22, 5, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'special_order': {
      // Clipboard checklist with green checkmarks
      ctx.save();
      ctx.rotate(-0.1);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-28, -34, 56, 70, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.beginPath();
      ctx.roundRect(-14, -42, 28, 13, 4);
      ctx.fill();
      ctx.stroke();
      [-14, 2, 18].forEach((ry) => {
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-19, ry);
        ctx.lineTo(-14, ry + 5);
        ctx.lineTo(-6, ry - 4);
        ctx.stroke();
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(0, ry - 1, 18, 4);
      });
      ctx.restore();
      break;
    }
    case 'farm_life_event': {
      // Charming Red Barn & Silo (exact icon from the original board!)
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(18, -22, 22, 54, [10, 10, 2, 2]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(-40, 2);
      ctx.lineTo(-26, -24);
      ctx.lineTo(0, -36);
      ctx.lineTo(22, -24);
      ctx.lineTo(22, 32);
      ctx.lineTo(-40, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White barn doors + X
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-20, 4, 28, 28);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-20, 4);
      ctx.lineTo(8, 32);
      ctx.moveTo(8, 4);
      ctx.lineTo(-20, 32);
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-20, 4, 28, 28);
      // Hayloft window
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-13, -18, 14, 13);
      ctx.strokeRect(-13, -18, 14, 13);
      break;
    }
    case 'market_mayhem': {
      // Comic starburst + bold purple/white "?"!
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? 44 : 26;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6D28D9';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.font = '900 68px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText('?', 0, 4);
      ctx.fillText('?', 0, 4);
      break;
    }
    case 'upgrade_booth': {
      // Striped red & white market canopy tent (exact board look!)
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      [-32, 32].forEach((px) => {
        ctx.beginPath();
        ctx.moveTo(px, -4);
        ctx.lineTo(px, 34);
        ctx.stroke();
      });
      // Counter
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-34, 12, 68, 20);
      ctx.strokeRect(-34, 12, 68, 20);
      // Striped trapezoid roof
      for (let i = 0; i < 5; i++) {
        const x1 = -44 + i * 17.6;
        const tx1 = -26 + i * 10.4;
        ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(tx1, -30);
        ctx.lineTo(tx1 + 10.4, -30);
        ctx.lineTo(x1 + 17.6, -2);
        ctx.lineTo(x1, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case 'market_fee': {
      // Stamped Official Permit Receipt with bold red seal!
      ctx.fillStyle = '#FFFDF5';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-29, -36, 58, 72, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(-19, -22, 38, 4);
      ctx.fillRect(-19, -12, 28, 4);
      // Red seal stamp
      ctx.save();
      ctx.rotate(-0.2);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 4;
      ctx.strokeRect(-22, 0, 44, 24);
      ctx.fillStyle = '#DC2626';
      ctx.font = '900 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FEE', 0, 13);
      ctx.restore();
      break;
    }
    case 'social_media_boost': {
      // Smartphone tilted with viral heart & sparks
      ctx.save();
      ctx.rotate(-0.18);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-22, -38, 44, 76, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#34D399';
      ctx.fillRect(-17, -28, 34, 52);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.lineTo(10, -2);
      ctx.lineTo(-6, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Floating red heart
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(24, -18, 9, 0, Math.PI * 2);
      ctx.arc(36, -18, 9, 0, Math.PI * 2);
      ctx.lineTo(30, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'meet_a_buyer': {
      // Friendly golden handshake + tiny lucky die
      ctx.fillStyle = '#F5B971';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-38, -14, 34, 24, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E09B52';
      ctx.beginPath();
      ctx.roundRect(4, -14, 34, 24, 9);
      ctx.fill();
      ctx.stroke();
      // Clasp oval
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.ellipse(0, 2, 18, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sleeve cuffs
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(-46, -16, 14, 28);
      ctx.strokeRect(-46, -16, 14, 28);
      ctx.fillStyle = '#1E6B42';
      ctx.fillRect(32, -16, 14, 28);
      ctx.strokeRect(32, -16, 14, 28);
      break;
    }
    case 'buy_inventory': {
      // Lucky wooden honey box + gleaming gold coin
      ctx.fillStyle = '#D99B52';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(38, -14);
      ctx.lineTo(38, 22);
      ctx.lineTo(0, 38);
      ctx.lineTo(-38, 22);
      ctx.lineTo(-38, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F2C17A';
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(38, -14);
      ctx.lineTo(0, 4);
      ctx.lineTo(-38, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, -28, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'restock_supplies': {
      // Stacked golden bonus crates & sacks
      ctx.fillStyle = '#D99B52';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      [-18, 4, 24].forEach((py, idx) => {
        ctx.beginPath();
        ctx.roundRect(-34 + idx * 3, py - 14, 68 - idx * 6, 18, 8);
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, -22, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', 0, -21);
      break;
    }
    case 'equipment_upgrade': {
      // Crossed gleaming wrench & golden bolt gear
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.save();
      ctx.rotate(0.75);
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(-9, -36, 18, 72, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.rotate(-0.75);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.roundRect(-9, -36, 18, 72, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'market_break': {
      // Steaming ceramic mug of coffee!
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      [-10, 4, 18].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx, -16);
        ctx.quadraticCurveTo(sx - 8, -32, sx, -46);
        ctx.stroke();
      });
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-24, -8, 48, 44, [4, 4, 16, 16]);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24, 14, 13, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#6B3E26';
      ctx.beginPath();
      ctx.ellipse(0, -6, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'market_close': {
      // Gleaming Gold Champion Trophy Cup!
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-26, -30);
      ctx.lineTo(26, -30);
      ctx.quadraticCurveTo(24, 14, 0, 16);
      ctx.quadraticCurveTo(-24, 14, -26, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-7, 15, 14, 16);
      ctx.strokeRect(-7, 15, 14, 16);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(-20, 30, 40, 10);
      ctx.strokeRect(-20, 30, 40, 10);
      break;
    }
    case 'setup_booth': {
      // Green & white striped market canopy + bright golden arrow
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 5; i++) {
        const x1 = -40 + i * 16;
        const tx1 = -24 + i * 9.6;
        ctx.fillStyle = i % 2 === 0 ? '#1E6B42' : '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(tx1, -30);
        ctx.lineTo(tx1 + 9.6, -30);
        ctx.lineTo(x1 + 16, -2);
        ctx.lineTo(x1, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(-26, 16);
      ctx.lineTo(6, 16);
      ctx.lineTo(6, 4);
      ctx.lineTo(34, 22);
      ctx.lineTo(6, 40);
      ctx.lineTo(6, 28);
      ctx.lineTo(-26, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'start':
    default: {
      // Bold Red START Arrow pointing onward!
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-40, -14);
      ctx.lineTo(8, -14);
      ctx.lineTo(8, -32);
      ctx.lineTo(44, 0);
      ctx.lineTo(8, 32);
      ctx.lineTo(8, 14);
      ctx.lineTo(-40, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

/**
 * Generates a high-resolution collectible playing-card top face with:
 * - Sunburst gradient & double gold-ink border
 * - Authentic cartoon illustration matching the official Jessica Farms board
 * - Outward-facing layout for every edge (and 45° diagonal orientation on corners!)
 */
export function createTileTopTexture(space: BoardSpace, maxAniso: number): THREE.CanvasTexture {
  const isCorner = space.edge === 'corner';
  const w = isCorner ? 512 : 340;
  const h = isCorner ? 384 : 440;
  const [canvas, ctx] = makeCanvas(w, h);
  const pal = getSpacePalette(space.type);

  // Outer card rim in rich ink + accent
  ctx.fillStyle = '#241710';
  ctx.fillRect(0, 0, w, h);

  // Inner sunburst gradient card face
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
  grad.addColorStop(0, pal.bgInner);
  grad.addColorStop(1, pal.topBg);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(12, 12, w - 24, h - 24, 24);
  ctx.fill();

  // Inner gold filigree pinstripe border
  ctx.strokeStyle = 'rgba(244, 192, 50, 0.85)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(22, 22, w - 44, h - 44, 18);
  ctx.stroke();

  if (isCorner) {
    // Rotate corner artwork 45° diagonally outward toward its corner seat!
    const rect = getTileWorldRect(space);
    const { cornerArtAngle } = getTileOrientation(space, rect);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(cornerArtAngle);

    // Subtle sunlit diamond backing ring
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Title arc / top text (faces inward)
    ctx.fillStyle = pal.textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 42px Georgia, serif';
    ctx.fillText(space.label, 0, -76, 220);

    // Hero cartoon illustration right in the center
    drawSpaceIllustration(ctx, space.type, 0, 4, 1.32);

    // Outward badge
    if (space.subLabel) {
      ctx.fillStyle = pal.badgeBg;
      ctx.beginPath();
      ctx.roundRect(-86, 62, 172, 42, 14);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = pal.badgeText;
      ctx.font = '900 22px sans-serif';
      ctx.fillText(space.subLabel, 0, 84, 158);
    }

    ctx.restore();
  } else {
    // === STANDARD EDGE CARD (Header inward, rich art center, bold badge outward!) ===
    // Top colored banner stripe (facing center of board)
    ctx.fillStyle = pal.stripe;
    ctx.beginPath();
    ctx.roundRect(14, 14, w - 28, 86, [22, 22, 0, 0]);
    ctx.fill();

    // Divider gold line under banner
    ctx.fillStyle = '#F4C032';
    ctx.fillRect(14, 96, w - 28, 7);

    // Bold readable card title inside banner
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const words = space.label.split(' ');
    if (words.length >= 2 && space.label.length > 9) {
      ctx.font = '900 32px Georgia, serif';
      ctx.fillText(words.slice(0, Math.ceil(words.length / 2)).join(' '), w / 2, 42, w - 48);
      ctx.fillText(words.slice(Math.ceil(words.length / 2)).join(' '), w / 2, 74, w - 48);
    } else {
      ctx.font = '900 40px Georgia, serif';
      ctx.fillText(space.label, w / 2, 57, w - 46);
    }

    // Soft cream art medallion window framing our custom cartoon illustration!
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.strokeStyle = 'rgba(36, 23, 16, 0.16)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(38, 126, w - 76, 198, 26);
    ctx.fill();
    ctx.stroke();

    // Custom hand-crafted cartoon illustration matching the official board!
    drawSpaceIllustration(ctx, space.type, w / 2, 224, 1.85);

    // Crisp embossed bottom badge (facing player seated outside!)
    if (space.subLabel) {
      const bw = w - 68;
      const bh = 68;
      const by = h - 30 - bh;
      ctx.fillStyle = '#241710';
      ctx.beginPath();
      ctx.roundRect((w - bw) / 2, by + 5, bw, bh, 18);
      ctx.fill();

      ctx.fillStyle = pal.badgeBg;
      ctx.beginPath();
      ctx.roundRect((w - bw) / 2, by, bw, bh, 18);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = pal.badgeText;
      ctx.font = '900 36px sans-serif';
      ctx.fillText(space.subLabel, w / 2, by + bh / 2 + 2, bw - 22);
    }
  }

  return toColorTex(canvas, maxAniso);
}

/**
 * Warm illustrated fallback canvas texture for the center artwork plane
 * so there is never a dark frame while the official PNG loads.
 */
export function createBoardCenterFallbackTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(768, 512);
  const grad = ctx.createRadialGradient(384, 256, 40, 384, 256, 460);
  grad.addColorStop(0, '#F5E7C3');
  grad.addColorStop(0.55, '#DCE9C8');
  grad.addColorStop(1, '#BDD4A4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 512);

  // Subtle plaza path ring
  ctx.strokeStyle = 'rgba(202, 169, 126, 0.55)';
  ctx.lineWidth = 42;
  ctx.strokeRect(110, 88, 548, 336);

  // Wooden title banner
  ctx.fillStyle = '#5B3418';
  ctx.beginPath();
  ctx.roundRect(164, 152, 440, 124, 22);
  ctx.fill();
  ctx.strokeStyle = '#E8BA6B';
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = '#FFF5DB';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE MARKET', 384, 212);
  ctx.fillStyle = '#F6C94E';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('BY JESSICA FARMS', 384, 254);

  ctx.fillStyle = '#3B5E31';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('ROLL · HOP · HAVE FUN · MOST CASH WINS!', 384, 344);
  return toColorTex(c, maxAniso);
}

/**
 * Generates crisp recessed meadow grass texture for the extended tabletop lawn.
 */
export function createMeadowTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#89B86B';
  ctx.fillRect(0, 0, 512, 512);

  // Gentle alternating lawn stripes
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 250, 220, 0.08)';
      ctx.fillRect(0, i * 64, 512, 64);
    }
  }
  // Tiny subtle wildflower & blade flecks
  for (let i = 0; i < 160; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    ctx.fillStyle = i % 9 === 0 ? '#FEF08A' : i % 11 === 0 ? '#FFFDF5' : 'rgba(62, 108, 44, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, i % 9 === 0 || i % 11 === 0 ? 3 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  return toColorTex(c, maxAniso, 9, 9);
}

/**
 * Creates a rounded-card pip face texture for the 3D tumbling dice (1..6).
 */
export function createDieFaceTexture(value: number, maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#FAF3E3';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#DFCCA9';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 236, 36);
  ctx.stroke();

  const pips: Record<number, Array<[number, number]>> = {
    1: [[128, 128]],
    2: [
      [74, 74],
      [182, 182],
    ],
    3: [
      [74, 74],
      [128, 128],
      [182, 182],
    ],
    4: [
      [74, 74],
      [182, 74],
      [74, 182],
      [182, 182],
    ],
    5: [
      [74, 74],
      [182, 74],
      [128, 128],
      [74, 182],
      [182, 182],
    ],
    6: [
      [74, 68],
      [182, 68],
      [74, 128],
      [182, 128],
      [74, 188],
      [182, 188],
    ],
  };

  const list = pips[value] || pips[1];
  for (const [px, py] of list) {
    ctx.fillStyle = value === 1 ? '#C73A2B' : '#241710';
    ctx.beginPath();
    ctx.arc(px, py, value === 1 ? 30 : 23, 0, Math.PI * 2);
    ctx.fill();
    // Subtle inner highlight for carved depth
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(px - 6, py - 6, value === 1 ? 8 : 6, 0, Math.PI * 2);
    ctx.fill();
  }
  return toColorTex(c, maxAniso);
}

/**
 * BoxGeometry material ordering is [+x, -x, +y, -y, +z, -z].
 * We assign pip faces so:
 *   +y (top)    = 1
 *   -y (bottom) = 6
 *   +z (front)  = 2
 *   -z (back)   = 5
 *   +x (right)  = 3
 *   -x (left)   = 4
 */
export function build3DDicePair(
  maxAniso: number
): {
  group: THREE.Group;
  die1: THREE.Mesh;
  die2: THREE.Mesh;
  dispose: () => void;
} {
  const faceValues = [3, 4, 1, 6, 2, 5]; // +x, -x, +y, -y, +z, -z
  const texes = faceValues.map((v) => createDieFaceTexture(v, maxAniso));
  const mats = texes.map(
    (map) =>
      new THREE.MeshPhysicalMaterial({
        map,
        roughness: 0.24,
        metalness: 0.04,
        clearcoat: 0.72,
        clearcoatRoughness: 0.16,
      })
  );
  const geo = new THREE.BoxGeometry(0.92, 0.92, 0.92);

  const die1 = new THREE.Mesh(geo, mats);
  die1.castShadow = true;
  die1.receiveShadow = true;
  die1.position.set(-0.78, 0.62, 1.65);

  const die2 = new THREE.Mesh(geo, mats);
  die2.castShadow = true;
  die2.receiveShadow = true;
  die2.position.set(0.78, 0.62, 1.65);

  const group = new THREE.Group();
  group.add(die1, die2);

  return {
    group,
    die1,
    die2,
    dispose: () => {
      geo.dispose();
      mats.forEach((m) => m.dispose());
      texes.forEach((t) => t.dispose());
    },
  };
}

/**
 * Euler rotation that puts the requested die face value (1..6) facing UP (+Y).
 */
export function getDieTopRotation(value: number): { x: number; z: number } {
  switch (value) {
    case 1:
      return { x: 0, z: 0 };
    case 2:
      return { x: -Math.PI / 2, z: 0 };
    case 3:
      return { x: 0, z: Math.PI / 2 };
    case 4:
      return { x: 0, z: -Math.PI / 2 };
    case 5:
      return { x: Math.PI / 2, z: 0 };
    case 6:
    default:
      return { x: Math.PI, z: 0 };
  }
}

/**
 * Helper tracker so any composite 3D group cleanly disposes all its resources.
 */
function makeTracker() {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, cast = true, receive = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  };
  return {
    trackGeo,
    trackMat,
    mesh,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Composite multi-part 3D Player Tokens grounded strictly at y = 0.
 * Booth Level (1–4) adds a gleaming gold collar/crown accent right around the pedestal!
 */
export function build3DToken(
  tokenId: TokenId,
  colorHex: string,
  boothLevel: 1 | 2 | 3 | 4,
  textures: TextureBundle
): { group: THREE.Group; dispose: () => void } {
  const t = makeTracker();
  const root = new THREE.Group();

  const accentColor = new THREE.Color(colorHex);
  const baseMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      color: accentColor,
      roughness: 0.28,
      metalness: 0.16,
      clearcoat: 0.65,
    })
  );
  const creamMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.55, metalness: 0.04 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4c032,
      roughness: 0.18,
      metalness: 0.9,
      clearcoat: 0.5,
    })
  );
  const darkMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x241710, roughness: 0.72, metalness: 0.08 })
  );

  // Turned wooden board-game pedestal (grounded at y=0)
  const base = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.32, 0.38, 0.13, 24)), baseMat);
  base.position.y = 0.065;
  root.add(base);

  const rim = t.mesh(
    t.trackGeo(new THREE.TorusGeometry(0.33, 0.032, 10, 24)),
    boothLevel >= 2 ? goldMat : creamMat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.12;
  root.add(rim);

  // Upgrade star/crown ring visually showing Booth Level!
  if (boothLevel >= 3) {
    const outerRing = t.mesh(t.trackGeo(new THREE.TorusGeometry(0.41, 0.02, 8, 28)), goldMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.05;
    root.add(outerRing);
  }
  if (boothLevel === 4) {
    const starGeo = t.trackGeo(new THREE.OctahedronGeometry(0.09, 0));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const gem = t.mesh(starGeo, goldMat);
      gem.position.set(Math.cos(a) * 0.36, 0.2, Math.sin(a) * 0.36);
      root.add(gem);
    }
  }

  switch (tokenId) {
    case 'honey_jar': {
      const pts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.18, 0),
        new THREE.Vector2(0.24, 0.08),
        new THREE.Vector2(0.25, 0.4),
        new THREE.Vector2(0.2, 0.5),
        new THREE.Vector2(0.15, 0.56),
        new THREE.Vector2(0.16, 0.62),
      ];
      const honeyMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xe69517,
          roughness: 0.12,
          metalness: 0.05,
          clearcoat: 1.0,
        })
      );
      const jar = t.mesh(t.trackGeo(new THREE.LatheGeometry(pts, 22)), honeyMat);
      jar.position.y = 0.13;
      root.add(jar);
      const label = t.mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.256, 0.256, 0.22, 22, 1, true)),
        t.trackMat(new THREE.MeshStandardMaterial({ map: textures.honeyLabel, roughness: 0.65 }))
      );
      label.position.y = 0.36;
      root.add(label);
      const lid = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 18)), goldMat);
      lid.position.y = 0.72;
      root.add(lid);
      break;
    }
    case 'bumblebee': {
      const bodyMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.08 })
      );
      const body = t.mesh(t.trackGeo(new THREE.SphereGeometry(0.24, 18, 14)), bodyMat);
      body.scale.set(0.95, 0.9, 1.32);
      body.position.y = 0.44;
      root.add(body);
      [-0.1, 0.1].forEach((z) => {
        const stripe = t.mesh(t.trackGeo(new THREE.TorusGeometry(0.21, 0.04, 8, 20)), darkMat);
        stripe.position.set(0, 0.44, z);
        root.add(stripe);
      });
      const wingMat = t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf0f9ff,
          roughness: 0.15,
          transparent: true,
          opacity: 0.78,
        })
      );
      const wingGeo = t.trackGeo(new THREE.SphereGeometry(0.16, 12, 10));
      wingGeo.scale(1.4, 0.18, 0.85);
      [-1, 1].forEach((dir) => {
        const w = t.mesh(wingGeo, wingMat, false, false);
        w.position.set(dir * 0.22, 0.66, -0.02);
        w.rotation.z = dir * 0.4;
        root.add(w);
      });
      break;
    }
    case 'red_tractor': {
      const redMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({ color: 0xc73a2b, roughness: 0.28, clearcoat: 0.8 })
      );
      const hood = t.mesh(t.trackGeo(new THREE.BoxGeometry(0.24, 0.22, 0.42)), redMat);
      hood.position.set(0, 0.34, 0.08);
      root.add(hood);
      const cab = t.mesh(t.trackGeo(new THREE.BoxGeometry(0.28, 0.32, 0.24)), redMat);
      cab.position.set(0, 0.48, -0.14);
      root.add(cab);
      const wBigGeo = t.trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 16));
      const wSmGeo = t.trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 14));
      [-0.18, 0.18].forEach((x) => {
        const wb = t.mesh(wBigGeo, darkMat);
        wb.rotation.z = Math.PI / 2;
        wb.position.set(x, 0.29, -0.14);
        root.add(wb);
        const ws = t.mesh(wSmGeo, darkMat);
        ws.rotation.z = Math.PI / 2;
        ws.position.set(x * 0.82, 0.22, 0.2);
        root.add(ws);
      });
      break;
    }
    case 'market_tent': {
      const poleGeo = t.trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8));
      [
        [-0.2, -0.2],
        [0.2, -0.2],
        [-0.2, 0.2],
        [0.2, 0.2],
      ].forEach(([px, pz]) => {
        const pole = t.mesh(poleGeo, creamMat);
        pole.position.set(px, 0.35, pz);
        root.add(pole);
      });
      const roof = t.mesh(t.trackGeo(new THREE.ConeGeometry(0.36, 0.3, 4)), baseMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 0.68;
      root.add(roof);
      const peak = t.mesh(t.trackGeo(new THREE.ConeGeometry(0.17, 0.14, 4)), creamMat);
      peak.rotation.y = Math.PI / 4;
      peak.position.y = 0.77;
      root.add(peak);
      break;
    }
    case 'delivery_truck': {
      const bodyMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({ color: accentColor, roughness: 0.26, clearcoat: 0.85 })
      );
      const cargo = t.mesh(t.trackGeo(new THREE.BoxGeometry(0.32, 0.24, 0.3)), creamMat);
      cargo.position.set(0, 0.36, -0.12);
      root.add(cargo);
      const cab = t.mesh(t.trackGeo(new THREE.BoxGeometry(0.3, 0.26, 0.22)), bodyMat);
      cab.position.set(0, 0.35, 0.14);
      root.add(cab);
      const wheelGeo = t.trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 14));
      [
        [-0.17, -0.14],
        [0.17, -0.14],
        [-0.17, 0.14],
        [0.17, 0.14],
      ].forEach(([wx, wz]) => {
        const w = t.mesh(wheelGeo, darkMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.22, wz);
        root.add(w);
      });
      break;
    }
    case 'sunflower':
    default: {
      const stemMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x2a7d46, roughness: 0.75 }));
      const petalMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf4c425, roughness: 0.45 }));
      const stem = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.04, 0.055, 0.44, 10)), stemMat);
      stem.position.y = 0.35;
      root.add(stem);
      const center = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16)), darkMat);
      center.rotation.x = Math.PI / 2;
      center.position.y = 0.64;
      root.add(center);
      const pGeo = t.trackGeo(new THREE.SphereGeometry(0.085, 8, 6));
      pGeo.scale(0.7, 1.5, 0.3);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const p = t.mesh(pGeo, petalMat);
        p.position.set(Math.cos(a) * 0.2, 0.64 + Math.sin(a) * 0.2, 0);
        p.rotation.z = a - Math.PI / 2;
        root.add(p);
      }
      break;
    }
  }

  return { group: root, dispose: t.dispose };
}

/**
 * Builds the rich surrounding farmers market park, corner 3D pop-up landmarks,
 * instanced oak trees, picket fence, string lights, bunting, and animated bees!
 */
export function buildMarketEnvironment(textures: TextureBundle): {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
} {
  const t = makeTracker();
  const root = new THREE.Group();

  const walnutMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d2e17, roughness: 0.62, metalness: 0.05 })
  );
  const honeyWoodMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.woodGrain,
      bumpMap: textures.woodBump,
      bumpScale: 0.025,
      roughness: 0.68,
      metalness: 0.03,
    })
  );
  const brassMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xe6b438, roughness: 0.22, metalness: 0.9, clearcoat: 0.5 })
  );
  const greenTentMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e6b42, roughness: 0.64 })
  );
  const creamMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.68 })
  );
  const redMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc73a2b, roughness: 0.58 })
  );

  // 1. Thick beveled walnut wooden tabletop frame beneath the board
  const frameBase = t.mesh(
    t.trackGeo(new THREE.BoxGeometry(BOARD_WORLD_W + 1.25, 0.56, BOARD_WORLD_D + 1.1)),
    walnutMat,
    true,
    true
  );
  frameBase.position.y = -0.22;
  root.add(frameBase);

  // Decorative honey-oak inner lip molding
  const lipN = t.mesh(t.trackGeo(new THREE.BoxGeometry(BOARD_WORLD_W + 0.68, 0.22, 0.34)), honeyWoodMat);
  lipN.position.set(0, 0.14, -BOARD_WORLD_D * 0.5 - 0.19);
  const lipS = lipN.clone();
  lipS.position.z = BOARD_WORLD_D * 0.5 + 0.19;
  const lipE = t.mesh(t.trackGeo(new THREE.BoxGeometry(0.34, 0.22, BOARD_WORLD_D + 0.68)), honeyWoodMat);
  lipE.position.set(BOARD_WORLD_W * 0.5 + 0.19, 0.14, 0);
  const lipW = lipE.clone();
  lipW.position.x = -BOARD_WORLD_W * 0.5 - 0.19;
  root.add(lipN, lipS, lipE, lipW);

  // 4 brushed brass corner protector caps
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([sx, sz]) => {
    const cap = t.mesh(t.trackGeo(new THREE.BoxGeometry(0.62, 0.62, 0.62)), brassMat);
    cap.position.set(sx * (BOARD_WORLD_W * 0.5 + 0.48), -0.17, sz * (BOARD_WORLD_D * 0.5 + 0.4));
    root.add(cap);
  });

  // 2. Corner 3D Landmark: START Welcome Archway (bottom-left outer corner)
  const arch = new THREE.Group();
  arch.position.set(-BOARD_WORLD_W * 0.5 - 1.15, 0, BOARD_WORLD_D * 0.5 + 0.15);
  arch.rotation.y = Math.PI * 0.22;
  const postGeo = t.trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 2.25, 10));
  const pL = t.mesh(postGeo, honeyWoodMat);
  pL.position.set(-0.95, 1.12, 0);
  const pR = t.mesh(postGeo, honeyWoodMat);
  pR.position.set(0.95, 1.12, 0);
  const beam = t.mesh(t.trackGeo(new THREE.BoxGeometry(2.35, 0.24, 0.24)), honeyWoodMat);
  beam.position.set(0, 2.22, 0);
  const startBanner = t.mesh(
    t.trackGeo(new THREE.BoxGeometry(1.75, 0.46, 0.08)),
    t.trackMat(new THREE.MeshStandardMaterial({ map: textures.boothSign, roughness: 0.6 }))
  );
  startBanner.position.set(0, 1.88, 0.14);
  arch.add(pL, pR, beam, startBanner);
  root.add(arch);

  // 3. Corner 3D Landmark: Market Close Honey Booth + Gold Trophy (bottom-right outer)
  const closeBooth = new THREE.Group();
  closeBooth.position.set(BOARD_WORLD_W * 0.5 + 1.45, 0, BOARD_WORLD_D * 0.5 - 0.15);
  closeBooth.rotation.y = -Math.PI * 0.26;
  const tentPoleGeo = t.trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 1.55, 8));
  [
    [-0.78, -0.62],
    [0.78, -0.62],
    [-0.78, 0.62],
    [0.78, 0.62],
  ].forEach(([px, pz]) => {
    const p = t.mesh(tentPoleGeo, creamMat);
    p.position.set(px, 0.77, pz);
    closeBooth.add(p);
  });
  const roof = t.mesh(t.trackGeo(new THREE.ConeGeometry(1.26, 0.62, 4)), greenTentMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.06, 1, 0.88);
  roof.position.y = 1.82;
  const cap = t.mesh(t.trackGeo(new THREE.ConeGeometry(0.56, 0.28, 4)), creamMat);
  cap.rotation.y = Math.PI / 4;
  cap.scale.set(1.06, 1, 0.88);
  cap.position.y = 1.98;
  const counter = t.mesh(t.trackGeo(new THREE.BoxGeometry(1.5, 0.56, 0.48)), honeyWoodMat);
  counter.position.set(0, 0.28, 0.22);
  // Mini trophy gleaming on counter
  const trophyPed = t.mesh(t.trackGeo(new THREE.BoxGeometry(0.32, 0.16, 0.28)), walnutMat);
  trophyPed.position.set(0, 0.64, 0.22);
  const trophyCup = t.mesh(t.trackGeo(new THREE.LatheGeometry([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.05, 0.12),
    new THREE.Vector2(0.18, 0.34),
    new THREE.Vector2(0.2, 0.44),
  ], 18)), brassMat);
  trophyCup.position.set(0, 0.72, 0.22);
  closeBooth.add(roof, cap, counter, trophyPed, trophyCup);
  root.add(closeBooth);

  // 4. Corner 3D Landmark: Market Break Cafe Umbrella & Giant Steaming Mug (top-right outer)
  const cafe = new THREE.Group();
  cafe.position.set(BOARD_WORLD_W * 0.5 + 1.45, 0, -BOARD_WORLD_D * 0.5 + 0.1);
  const uPole = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 2.25, 10)), honeyWoodMat);
  uPole.position.y = 1.12;
  const umbrella = t.mesh(t.trackGeo(new THREE.ConeGeometry(1.38, 0.55, 8)), redMat);
  umbrella.position.y = 2.15;
  const cafeTable = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.75, 0.68, 0.1, 20)), honeyWoodMat);
  cafeTable.position.y = 0.64;
  const mug = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.22, 0.19, 0.38, 16)), creamMat);
  mug.position.set(0.28, 0.88, 0.18);
  const steamGeo = t.trackGeo(new THREE.SphereGeometry(0.09, 8, 8));
  const steamMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false })
  );
  const steams = [0, 1, 2].map(() => {
    const s = t.mesh(steamGeo, steamMat, false, false);
    cafe.add(s);
    return s;
  });
  cafe.add(uPole, umbrella, cafeTable, mug);
  root.add(cafe);

  // 5. Corner 3D Landmark: Set Up Your Booth Cart & Sunflowers (top-left outer)
  const cart = new THREE.Group();
  cart.position.set(-BOARD_WORLD_W * 0.5 - 1.45, 0, -BOARD_WORLD_D * 0.5 + 0.1);
  cart.rotation.y = 0.42;
  const cartBox = t.mesh(t.trackGeo(new THREE.BoxGeometry(1.38, 0.52, 0.82)), honeyWoodMat);
  cartBox.position.y = 0.56;
  const cartRoof = t.mesh(t.trackGeo(new THREE.BoxGeometry(1.56, 0.12, 0.96)), greenTentMat);
  cartRoof.position.y = 1.66;
  [-0.58, 0.58].forEach((x) => {
    const cp = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8)), honeyWoodMat);
    cp.position.set(x, 1.2, 0);
    cart.add(cp);
    const wheel = t.mesh(t.trackGeo(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 16)), walnutMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x * 0.82, 0.26, 0.44);
    cart.add(wheel);
  });
  cart.add(cartBox, cartRoof);
  root.add(cart);

  // 6. Hanging wooden "The Market" Hero Signpost behind the top edge
  const signGroup = new THREE.Group();
  signGroup.position.set(0, 0, -BOARD_WORLD_D * 0.5 - 1.3);
  const sPostGeo = t.trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 2.75, 10));
  const spL = t.mesh(sPostGeo, walnutMat);
  spL.position.set(-2.55, 1.36, 0);
  const spR = t.mesh(sPostGeo, walnutMat);
  spR.position.set(2.55, 1.36, 0);
  const sCross = t.mesh(t.trackGeo(new THREE.BoxGeometry(5.6, 0.22, 0.22)), walnutMat);
  sCross.position.set(0, 2.66, 0);
  const mainBoard = t.mesh(
    t.trackGeo(new THREE.BoxGeometry(4.4, 1.18, 0.12)),
    t.trackMat(new THREE.MeshStandardMaterial({ map: textures.boothSign, roughness: 0.52 }))
  );
  mainBoard.position.set(0, 1.98, 0);
  signGroup.add(spL, spR, sCross, mainBoard);
  root.add(signGroup);

  // 7. InstancedMesh leafy park oak trees framing the meadow perimeter
  const treeCoords: Array<[number, number, number]> = [
    [-11.8, -7.8, 1.15],
    [-8.6, -8.4, 0.95],
    [-4.8, -8.8, 1.05],
    [4.9, -8.6, 1.1],
    [9.1, -8.2, 0.92],
    [12.0, -7.4, 1.2],
    [-12.2, -3.1, 1.05],
    [-12.6, 2.2, 0.95],
    [-11.5, 6.8, 1.08],
    [12.2, -2.5, 1.02],
    [12.5, 2.8, 1.14],
    [11.4, 6.9, 0.96],
    [-6.5, 8.6, 0.85],
    [6.6, 8.5, 0.9],
  ];
  const trunkGeo = t.trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 1.55, 8));
  const trunkMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 }));
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const crownGeo = t.trackGeo(new THREE.DodecahedronGeometry(1.18, 1));
  const crownMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 }));
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length);
  crowns.castShadow = true;
  crowns.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const treePalette = [0x3c7d3b, 0x4d8f42, 0x2f6d34, 0x5c9b46, 0xd99b26];
  treeCoords.forEach(([x, z, s], idx) => {
    dummy.position.set(x, 0.72 * s, z);
    dummy.rotation.set(0, idx * 0.8, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x, 2.05 * s, z);
    dummy.scale.set(s * 1.12, s * 0.92, s * 1.05);
    dummy.updateMatrix();
    crowns.setMatrixAt(idx, dummy.matrix);

    // Subtle sunlit green + occasional golden autumn maple tree
    tint.setHex(treePalette[idx % treePalette.length]);
    crowns.setColorAt(idx, tint);
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  root.add(trunks, crowns);

  // 8. Warm Edison string-light poles along top and side lawn edges
  const lampPos: Array<[number, number]> = [
    [-9.2, -6.2],
    [-4.6, -6.4],
    [4.6, -6.4],
    [9.2, -6.2],
    [-9.6, 5.8],
    [9.6, 5.8],
  ];
  const lPostGeo = t.trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 8));
  const bulbGeo = t.trackGeo(new THREE.SphereGeometry(0.16, 12, 10));
  const bulbMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff5c0,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    })
  );
  lampPos.forEach(([lx, lz]) => {
    const p = t.mesh(lPostGeo, walnutMat);
    p.position.set(lx, 1.4, lz);
    const b = t.mesh(bulbGeo, bulbMat, false, false);
    b.position.set(lx, 2.88, lz);
    root.add(p, b);
  });

  // 9. Animated orbiting golden bumblebees buzzing joyfully over the meadow
  const beeBodyGeo = t.trackGeo(new THREE.SphereGeometry(0.13, 12, 10));
  beeBodyGeo.scale(1, 0.9, 1.35);
  const beeBodyMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
  const beeWingGeo = t.trackGeo(new THREE.SphereGeometry(0.09, 8, 6));
  beeWingGeo.scale(1.5, 0.2, 0.8);
  const beeWingMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.78 })
  );
  const bees = Array.from({ length: 4 }).map((_, i) => {
    const g = new THREE.Group();
    g.add(t.mesh(beeBodyGeo, beeBodyMat, false, false));
    const wl = t.mesh(beeWingGeo, beeWingMat, false, false);
    wl.position.set(-0.11, 0.1, 0);
    const wr = t.mesh(beeWingGeo, beeWingMat, false, false);
    wr.position.set(0.11, 0.1, 0);
    g.add(wl, wr);
    root.add(g);
    return { g, wl, wr, rX: 5.5 + i * 1.4, rZ: 3.4 + (i % 2) * 1.5, speed: 0.35 + i * 0.12, phase: i * 1.6 };
  });

  // 10. Wooden meadow picket fence framing the back yard
  const postFenceGeo = t.trackGeo(new THREE.BoxGeometry(0.14, 0.85, 0.14));
  const railGeo = t.trackGeo(new THREE.BoxGeometry(2.15, 0.12, 0.08));
  for (let fx = -10.5; fx <= 10.5; fx += 2.1) {
    const fp = t.mesh(postFenceGeo, creamMat);
    fp.position.set(fx, 0.42, -7.2);
    root.add(fp);
    if (fx < 10) {
      const r1 = t.mesh(railGeo, creamMat);
      r1.position.set(fx + 1.05, 0.3, -7.2);
      const r2 = t.mesh(railGeo, creamMat);
      r2.position.set(fx + 1.05, 0.62, -7.2);
      root.add(r1, r2);
    }
  }

  return {
    group: root,
    update: (_dt, elapsed) => {
      trophyCup.rotation.y = elapsed * 0.9;
      steams.forEach((s, i) => {
        const p = (elapsed * 0.45 + i * 0.33) % 1;
        s.position.set(
          0.28 + Math.sin(elapsed * 2 + i * 2) * 0.08,
          1.12 + p * 0.72,
          0.18 + Math.cos(elapsed * 1.7 + i * 2) * 0.06
        );
        s.scale.setScalar(0.55 + p * 0.7);
      });
      bees.forEach((b) => {
        const a = elapsed * b.speed + b.phase;
        b.g.position.set(Math.cos(a) * b.rX, 1.55 + Math.sin(elapsed * 2.6 + b.phase) * 0.35, Math.sin(a) * b.rZ);
        b.g.rotation.y = -a + Math.PI * 0.5;
        b.wl.rotation.z = Math.sin(elapsed * 32 + b.phase) * 0.45;
        b.wr.rotation.z = -Math.sin(elapsed * 32 + b.phase) * 0.45;
      });
    },
    dispose: t.dispose,
  };
}
