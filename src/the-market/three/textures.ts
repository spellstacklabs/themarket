import * as THREE from 'three';

/**
 * Procedural HTML5 Canvas texture library for 3D Card Dioramas.
 * Zero external files / zero 404s. All color textures enforce SRGBColorSpace
 * and max anisotropy for razor-sharp grazing angles.
 */

export interface TextureBundle {
  contactShadow: THREE.CanvasTexture;
  woodGrain: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  cobblestone: THREE.CanvasTexture;
  honeyLabel: THREE.CanvasTexture;
  hotHoneyLabel: THREE.CanvasTexture;
  reelScreen: THREE.CanvasTexture;
  permitReceipt: THREE.CanvasTexture;
  chalkboardSign: THREE.CanvasTexture;
  boothSign: THREE.CanvasTexture;
  latteArt: THREE.CanvasTexture;
  trophyPlaque: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAniso: number,
  isColor = true,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAniso));
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAniso: number): TextureBundle {
  // 1. Soft radial contact shadow
  const [shC, shCtx] = makeCanvas(256, 256);
  const grad = shCtx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(20, 12, 6, 0.58)');
  grad.addColorStop(0.55, 'rgba(20, 12, 6, 0.24)');
  grad.addColorStop(1, 'rgba(20, 12, 6, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 256, 256);
  const contactShadow = finalizeTexture(shC, maxAniso, true);

  // 2. Warm farm wood planks + matching bump map
  const [wC, wCtx] = makeCanvas(512, 512);
  const [wbC, wbCtx] = makeCanvas(512, 512);
  wCtx.fillStyle = '#B87B3E';
  wCtx.fillRect(0, 0, 512, 512);
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 6; row++) {
    const y0 = row * (512 / 6);
    const tone = 165 + ((row * 17) % 28);
    wCtx.fillStyle = `rgb(${tone}, ${Math.round(tone * 0.67)}, ${Math.round(tone * 0.34)})`;
    wCtx.fillRect(0, y0, 512, 512 / 6 - 3);
    // Fine grain lines
    for (let i = 0; i < 42; i++) {
      const gy = y0 + ((i * 2.1 + row * 7) % (512 / 6 - 4));
      wCtx.strokeStyle = i % 2 === 0 ? 'rgba(84,48,18,0.16)' : 'rgba(255,222,170,0.12)';
      wCtx.lineWidth = 1.5;
      wCtx.beginPath();
      wCtx.moveTo(0, gy);
      wCtx.bezierCurveTo(170, gy + Math.sin(i) * 4, 340, gy - Math.cos(i) * 4, 512, gy);
      wCtx.stroke();

      wbCtx.strokeStyle = i % 2 === 0 ? 'rgba(60,60,60,0.35)' : 'rgba(210,210,210,0.28)';
      wbCtx.lineWidth = 1.5;
      wbCtx.beginPath();
      wbCtx.moveTo(0, gy);
      wbCtx.bezierCurveTo(170, gy + Math.sin(i) * 4, 340, gy - Math.cos(i) * 4, 512, gy);
      wbCtx.stroke();
    }
    // Plank seam
    wCtx.fillStyle = '#5E3818';
    wCtx.fillRect(0, y0 + 512 / 6 - 3, 512, 3);
    wbCtx.fillStyle = '#202020';
    wbCtx.fillRect(0, y0 + 512 / 6 - 3, 512, 3);
  }
  const woodGrain = finalizeTexture(wC, maxAniso, true, 1, 1);
  const woodBump = finalizeTexture(wbC, maxAniso, false, 1, 1);

  // 3. Cobblestone plaza surface
  const [cobC, cobCtx] = makeCanvas(512, 512);
  cobCtx.fillStyle = '#9D8C79';
  cobCtx.fillRect(0, 0, 512, 512);
  const rows = 10;
  const cols = 8;
  const cw = 512 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const xShift = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 188 + (((r * 13 + c * 29) * 19) % 34) - 17;
      cobCtx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 22})`;
      cobCtx.beginPath();
      cobCtx.roundRect(c * cw + xShift + 3, r * ch + 3, cw - 6, ch - 6, 8);
      cobCtx.fill();
    }
  }
  const cobblestone = finalizeTexture(cobC, maxAniso, true, 2, 2);

  // 4. Jessica Farms Raw Honey Jar Label
  const [hlC, hlCtx] = makeCanvas(512, 256);
  hlCtx.fillStyle = '#FFF6DF';
  hlCtx.fillRect(0, 0, 512, 256);
  hlCtx.strokeStyle = '#C98A1A';
  hlCtx.lineWidth = 10;
  hlCtx.strokeRect(12, 12, 488, 232);
  hlCtx.fillStyle = '#241710';
  hlCtx.font = 'bold 42px Georgia, serif';
  hlCtx.textAlign = 'center';
  hlCtx.fillText('JESSICA FARMS', 256, 98);
  hlCtx.fillStyle = '#B86B14';
  hlCtx.font = 'bold 34px sans-serif';
  hlCtx.fillText('RAW LOCAL HONEY', 256, 152);
  hlCtx.fillStyle = '#1E6B42';
  hlCtx.font = 'bold 24px sans-serif';
  hlCtx.fillText('PURE · UNFILTERED · WILDFLOWER', 256, 202);
  const honeyLabel = finalizeTexture(hlC, maxAniso, true);

  // 5. Hot Honey Label
  const [hhC, hhCtx] = makeCanvas(512, 256);
  hhCtx.fillStyle = '#241710';
  hhCtx.fillRect(0, 0, 512, 256);
  hhCtx.strokeStyle = '#F2B705';
  hhCtx.lineWidth = 10;
  hhCtx.strokeRect(12, 12, 488, 232);
  hhCtx.fillStyle = '#F2B705';
  hhCtx.font = 'bold 38px Georgia, serif';
  hhCtx.textAlign = 'center';
  hhCtx.fillText('JESSICA FARMS', 256, 92);
  hhCtx.fillStyle = '#EF4444';
  hhCtx.font = 'bold 48px sans-serif';
  hhCtx.fillText('HOT HONEY', 256, 158);
  hhCtx.fillStyle = '#FFF7DF';
  hhCtx.font = 'bold 24px sans-serif';
  hhCtx.fillText('SWEET HEAT DRIZZLE', 256, 206);
  const hotHoneyLabel = finalizeTexture(hhC, maxAniso, true);

  // 6. Viral Smartphone Reel Screen
  const [rsC, rsCtx] = makeCanvas(256, 512);
  const rGrad = rsCtx.createLinearGradient(0, 0, 0, 512);
  rGrad.addColorStop(0, '#F59E0B');
  rGrad.addColorStop(0.55, '#D97706');
  rGrad.addColorStop(1, '#241710');
  rsCtx.fillStyle = rGrad;
  rsCtx.fillRect(0, 0, 256, 512);
  // Stylized honey pour graphic
  rsCtx.fillStyle = '#FDE047';
  rsCtx.beginPath();
  rsCtx.arc(128, 210, 62, 0, Math.PI * 2);
  rsCtx.fill();
  rsCtx.fillStyle = '#241710';
  rsCtx.fillRect(20, 28, 126, 36);
  rsCtx.fillStyle = '#EF4444';
  rsCtx.beginPath();
  rsCtx.arc(40, 46, 7, 0, Math.PI * 2);
  rsCtx.fill();
  rsCtx.fillStyle = '#FFFFFF';
  rsCtx.font = 'bold 20px sans-serif';
  rsCtx.textAlign = 'left';
  rsCtx.fillText('VIRAL', 56, 53);
  rsCtx.textAlign = 'center';
  rsCtx.fillStyle = '#FFFFFF';
  rsCtx.font = 'bold 26px sans-serif';
  rsCtx.fillText('180K VIEWS', 128, 365);
  rsCtx.fillStyle = '#FDE68A';
  rsCtx.font = 'bold 18px sans-serif';
  rsCtx.fillText('@JessicaFarms', 128, 405);
  rsCtx.fillStyle = '#86EFAC';
  rsCtx.font = 'bold 20px sans-serif';
  rsCtx.fillText('2x NEXT SALE!', 128, 452);
  const reelScreen = finalizeTexture(rsC, maxAniso, true);

  // 7. Official Market Fee Permit Receipt
  const [prC, prCtx] = makeCanvas(384, 512);
  prCtx.fillStyle = '#FFFDF5';
  prCtx.fillRect(0, 0, 384, 512);
  prCtx.fillStyle = '#241710';
  prCtx.font = 'bold 28px Georgia, serif';
  prCtx.textAlign = 'center';
  prCtx.fillText('TOWN MARKET', 192, 68);
  prCtx.font = 'bold 20px sans-serif';
  prCtx.fillStyle = '#6E5641';
  prCtx.fillText('OFFICIAL PERMIT', 192, 102);
  prCtx.strokeStyle = '#C9B496';
  prCtx.lineWidth = 3;
  prCtx.beginPath();
  prCtx.moveTo(36, 128);
  prCtx.lineTo(348, 128);
  prCtx.stroke();
  prCtx.textAlign = 'left';
  prCtx.fillStyle = '#3E2C1E';
  prCtx.font = '20px monospace';
  prCtx.fillText('Booth Space....$40', 44, 186);
  prCtx.fillText('Square Music...$10', 44, 226);
  prCtx.fillText('TOTAL DUE.....-$50', 44, 286);
  // Red PAID stamp box
  prCtx.save();
  prCtx.translate(192, 390);
  prCtx.rotate(-0.18);
  prCtx.strokeStyle = '#C73A2B';
  prCtx.lineWidth = 8;
  prCtx.strokeRect(-112, -38, 224, 76);
  prCtx.fillStyle = '#C73A2B';
  prCtx.font = 'bold 42px sans-serif';
  prCtx.textAlign = 'center';
  prCtx.fillText('PAID -$50', 0, 15);
  prCtx.restore();
  const permitReceipt = finalizeTexture(prC, maxAniso, true);

  // 8. A-Frame Chalkboard Sign
  const [cbC, cbCtx] = makeCanvas(256, 384);
  cbCtx.fillStyle = '#1E2421';
  cbCtx.fillRect(0, 0, 256, 384);
  cbCtx.strokeStyle = '#F6DF98';
  cbCtx.lineWidth = 8;
  cbCtx.strokeRect(14, 14, 228, 356);
  cbCtx.fillStyle = '#F6C31B';
  cbCtx.font = 'bold 34px Georgia, serif';
  cbCtx.textAlign = 'center';
  cbCtx.fillText('HONEY', 128, 92);
  cbCtx.fillStyle = '#FFFDF6';
  cbCtx.font = 'bold 24px sans-serif';
  cbCtx.fillText('CREAMED', 128, 156);
  cbCtx.fillStyle = '#F87171';
  cbCtx.fillText('HOT HONEY', 128, 218);
  cbCtx.fillStyle = '#86EFAC';
  cbCtx.fillText('LOCAL', 128, 284);
  cbCtx.fillStyle = '#FDE68A';
  cbCtx.font = '18px sans-serif';
  cbCtx.fillText('FREE SAMPLES!', 128, 336);
  const chalkboardSign = finalizeTexture(cbC, maxAniso, true);

  // 9. Hanging Wooden Booth Sign
  const [bsC, bsCtx] = makeCanvas(512, 160);
  bsCtx.fillStyle = '#E8BA6B';
  bsCtx.fillRect(0, 0, 512, 160);
  bsCtx.strokeStyle = '#4A2C14';
  bsCtx.lineWidth = 10;
  bsCtx.strokeRect(8, 8, 496, 144);
  bsCtx.fillStyle = '#241710';
  bsCtx.font = 'bold 54px Georgia, serif';
  bsCtx.textAlign = 'center';
  bsCtx.fillText('JESSICA FARMS', 256, 98);
  bsCtx.font = 'bold 22px sans-serif';
  bsCtx.fillStyle = '#7A3E10';
  bsCtx.fillText('LOCAL HONEY & MARKET GOODS', 256, 134);
  const boothSign = finalizeTexture(bsC, maxAniso, true);

  // 10. Latte Art Coffee Foam
  const [laC, laCtx] = makeCanvas(256, 256);
  laCtx.fillStyle = '#7B4621';
  laCtx.fillRect(0, 0, 256, 256);
  const cGrad = laCtx.createRadialGradient(128, 128, 20, 128, 128, 122);
  cGrad.addColorStop(0, '#965A2C');
  cGrad.addColorStop(0.85, '#683918');
  cGrad.addColorStop(1, '#4C2810');
  laCtx.fillStyle = cGrad;
  laCtx.fillRect(0, 0, 256, 256);
  // Foam heart
  laCtx.fillStyle = '#FFF4DF';
  laCtx.beginPath();
  laCtx.moveTo(128, 184);
  laCtx.bezierCurveTo(64, 144, 62, 82, 102, 80);
  laCtx.bezierCurveTo(120, 79, 128, 96, 128, 106);
  laCtx.bezierCurveTo(128, 96, 136, 79, 154, 80);
  laCtx.bezierCurveTo(194, 82, 192, 144, 128, 184);
  laCtx.fill();
  const latteArt = finalizeTexture(laC, maxAniso, true);

  // 11. Trophy Brass Plaque
  const [tpC, tpCtx] = makeCanvas(384, 128);
  tpCtx.fillStyle = '#D9A436';
  tpCtx.fillRect(0, 0, 384, 128);
  tpCtx.strokeStyle = '#7A5410';
  tpCtx.lineWidth = 8;
  tpCtx.strokeRect(8, 8, 368, 112);
  tpCtx.fillStyle = '#241710';
  tpCtx.font = 'bold 34px Georgia, serif';
  tpCtx.textAlign = 'center';
  tpCtx.fillText('MOST PROFIT', 192, 60);
  tpCtx.font = 'bold 22px sans-serif';
  tpCtx.fillText('JESSICA FARMS CUP', 192, 98);
  const trophyPlaque = finalizeTexture(tpC, maxAniso, true);

  const all = [
    contactShadow,
    woodGrain,
    woodBump,
    cobblestone,
    honeyLabel,
    hotHoneyLabel,
    reelScreen,
    permitReceipt,
    chalkboardSign,
    boothSign,
    latteArt,
    trophyPlaque,
  ];

  return {
    contactShadow,
    woodGrain,
    woodBump,
    cobblestone,
    honeyLabel,
    hotHoneyLabel,
    reelScreen,
    permitReceipt,
    chalkboardSign,
    boothSign,
    latteArt,
    trophyPlaque,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
