import * as THREE from 'three';
import { ActiveSpaceModalState, EventCard } from '../types/game';
import { TextureBundle } from './textures';

export type CardSceneId =
  | 'honey_harvest'
  | 'storm_weather'
  | 'sunny_farm'
  | 'delivery_truck'
  | 'market_booth'
  | 'viral_social'
  | 'customer_rush'
  | 'coffee_break'
  | 'market_trophy'
  | 'market_fee'
  | 'equipment_gear'
  | 'wholesale_deal';

export interface CardSceneMeta {
  id: CardSceneId;
  title: string;
  subtitle: string;
  skyColor: string;
  fogColor: string;
  accentHex: string;
  defaultCamPos: [number, number, number];
  defaultTarget: [number, number, number];
}

export const CARD_SCENE_CATALOG: CardSceneMeta[] = [
  {
    id: 'honey_harvest',
    title: 'Golden Apiary & Honey Harvest',
    subtitle: 'Farm Life · Hive, Glass Jar & Buzzing Bees',
    skyColor: '#F5E7C8',
    fogColor: '#F5E7C8',
    accentHex: '#D98A16',
    defaultCamPos: [3.2, 2.35, 3.6],
    defaultTarget: [0, 0.85, 0],
  },
  {
    id: 'market_booth',
    title: 'Jessica Farms Striped Booth',
    subtitle: 'Upgrade Booth · Canopy, Shelves & Honey Display',
    skyColor: '#E5EFE8',
    fogColor: '#E5EFE8',
    accentHex: '#1E6B42',
    defaultCamPos: [3.6, 2.45, 4.1],
    defaultTarget: [0, 1.05, 0],
  },
  {
    id: 'storm_weather',
    title: 'Market Tent in a Passing Squall',
    subtitle: 'Market Mayhem · Raindrops & Gusting Canopy',
    skyColor: '#CBD6E4',
    fogColor: '#CBD6E4',
    accentHex: '#3B82F6',
    defaultCamPos: [3.5, 2.55, 4.0],
    defaultTarget: [0, 1.15, 0],
  },
  {
    id: 'delivery_truck',
    title: 'Vintage Farm Delivery Truck',
    subtitle: 'Local Delivery · Loaded Wooden Bed & Crates',
    skyColor: '#DCEAF7',
    fogColor: '#DCEAF7',
    accentHex: '#2563EB',
    defaultCamPos: [3.6, 2.05, 3.6],
    defaultTarget: [0, 0.72, 0],
  },
  {
    id: 'sunny_farm',
    title: 'Heirloom Harvest & Sunflowers',
    subtitle: 'Farm Life · Wooden Crate & Swaying Blooms',
    skyColor: '#FBF0CE',
    fogColor: '#FBF0CE',
    accentHex: '#E09F1F',
    defaultCamPos: [3.1, 2.25, 3.4],
    defaultTarget: [0, 0.85, 0],
  },
  {
    id: 'viral_social',
    title: 'Viral Reel & Press Spotlight',
    subtitle: 'Social Media Boost · Tripod Ring Light & Hot Honey',
    skyColor: '#E1F4EC',
    fogColor: '#E1F4EC',
    accentHex: '#059669',
    defaultCamPos: [3.1, 2.15, 3.5],
    defaultTarget: [0, 0.92, 0],
  },
  {
    id: 'customer_rush',
    title: 'Customer Rush Plaza',
    subtitle: 'Customer Rush! · Eager Shoppers & Tasting Counter',
    skyColor: '#FCE9E5',
    fogColor: '#FCE9E5',
    accentHex: '#C73A2B',
    defaultCamPos: [3.8, 2.55, 3.9],
    defaultTarget: [0, 0.8, 0],
  },
  {
    id: 'coffee_break',
    title: 'Market Break Coffee & Sourdough',
    subtitle: 'Market Break · Steaming Latte Art & Warm Loaf',
    skyColor: '#F6E7DC',
    fogColor: '#F6E7DC',
    accentHex: '#8A2E25',
    defaultCamPos: [2.85, 2.15, 3.05],
    defaultTarget: [0, 0.58, 0],
  },
  {
    id: 'market_trophy',
    title: 'Market Champion Cup',
    subtitle: 'Market Close · Brushed Gold Chalice & Coins',
    skyColor: '#F7EBD0',
    fogColor: '#F7EBD0',
    accentHex: '#C98A14',
    defaultCamPos: [3.0, 2.1, 3.3],
    defaultTarget: [0, 0.92, 0],
  },
  {
    id: 'market_fee',
    title: 'Official Permit & Cash Box',
    subtitle: 'Market Fee -$50 · Clipboard, Stamp & Tin Box',
    skyColor: '#F8E3E1',
    fogColor: '#F8E3E1',
    accentHex: '#C73A2B',
    defaultCamPos: [3.1, 2.3, 3.3],
    defaultTarget: [0, 0.65, 0],
  },
  {
    id: 'equipment_gear',
    title: 'Pro Vendor Gear Bench',
    subtitle: 'Equipment Upgrade · Card Reader, Cooler & Sign',
    skyColor: '#E3ECF8',
    fogColor: '#E3ECF8',
    accentHex: '#2563EB',
    defaultCamPos: [3.4, 2.25, 3.7],
    defaultTarget: [0, 0.85, 0],
  },
  {
    id: 'wholesale_deal',
    title: 'Wholesale Pallet & Wax Contract',
    subtitle: 'Meet a Buyer · Bulk Honey Crates & Gold Seal',
    skyColor: '#F6EAD5',
    fogColor: '#F6EAD5',
    accentHex: '#B45309',
    defaultCamPos: [3.3, 2.2, 3.5],
    defaultTarget: [0, 0.82, 0],
  },
];

export function getCardSceneMeta(id: CardSceneId): CardSceneMeta {
  return CARD_SCENE_CATALOG.find((m) => m.id === id) || CARD_SCENE_CATALOG[0];
}

export function getSceneIdForEventCard(card: EventCard): CardSceneId {
  switch (card.icon) {
    case 'bee':
    case 'jar':
      return 'honey_harvest';
    case 'rain':
    case 'wind':
      return 'storm_weather';
    case 'sun':
      return 'sunny_farm';
    case 'truck':
      return 'delivery_truck';
    case 'phone':
    case 'news':
      return 'viral_social';
    case 'crowd':
      return 'customer_rush';
    case 'coffee':
      return 'coffee_break';
    case 'trophy':
      return 'market_trophy';
    case 'alert':
      return 'market_fee';
    case 'tools':
      return 'equipment_gear';
    case 'handshake':
      return 'wholesale_deal';
    case 'sparkle':
    default:
      return card.deck === 'farm_life' ? 'honey_harvest' : 'viral_social';
  }
}

export function getSceneIdForModal(modal: ActiveSpaceModalState): CardSceneId {
  if (modal.eventCard) {
    return getSceneIdForEventCard(modal.eventCard);
  }
  switch (modal.space.type) {
    case 'buy_inventory':
    case 'restock_supplies':
      return 'wholesale_deal';
    case 'sell_goods':
      return 'honey_harvest';
    case 'customer_rush':
      return 'customer_rush';
    case 'upgrade_booth':
    case 'setup_booth':
      return 'market_booth';
    case 'equipment_upgrade':
      return 'equipment_gear';
    case 'market_fee':
      return 'market_fee';
    case 'social_media_boost':
      return 'viral_social';
    case 'meet_a_buyer':
    case 'special_order':
      return 'wholesale_deal';
    case 'local_delivery':
      return 'delivery_truck';
    case 'market_break':
      return 'coffee_break';
    case 'market_close':
    case 'start':
      return 'market_trophy';
    default:
      return 'honey_harvest';
  }
}

export interface BuiltDiorama {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

// Pre-allocated scratch helpers (zero GC inside animation loops!)
const _dummy = new THREE.Object3D();

/**
 * Helper to track geometries & materials created inside a diorama for guaranteed cleanup.
 */
function createDioramaTracker() {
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

  const makeMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    castShadow = true,
    receiveShadow = true
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    return m;
  };

  const dispose = () => {
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  };

  return { trackGeo, trackMat, makeMesh, dispose };
}

/**
 * Grounded circular tabletop base + soft radial contact shadow at y = 0.012
 * so every diorama sits anchored with zero floating or Z-fighting.
 */
function buildGroundStage(
  t: ReturnType<typeof createDioramaTracker>,
  textures: TextureBundle,
  surface: 'meadow' | 'cobble' | 'wood' | 'stone',
  radius = 2.05
): THREE.Group {
  const stage = new THREE.Group();

  // Beveled wooden diorama coaster rim
  const rimGeo = t.trackGeo(new THREE.CylinderGeometry(radius + 0.08, radius + 0.14, 0.16, 40));
  const rimMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c3a1e,
      roughness: 0.62,
      metalness: 0.06,
    })
  );
  const rim = t.makeMesh(rimGeo, rimMat, false, true);
  rim.position.y = -0.09;
  stage.add(rim);

  // Top play ground disk flush at y = 0
  const topGeo = t.trackGeo(new THREE.CylinderGeometry(radius, radius + 0.02, 0.04, 40));
  let topMat: THREE.MeshStandardMaterial;
  if (surface === 'cobble') {
    topMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.cobblestone,
        roughness: 0.88,
        metalness: 0.02,
      })
    );
  } else if (surface === 'wood') {
    topMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.woodGrain,
        bumpMap: textures.woodBump,
        bumpScale: 0.03,
        roughness: 0.72,
        metalness: 0.04,
      })
    );
  } else if (surface === 'stone') {
    topMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8cbb6,
        roughness: 0.82,
        metalness: 0.05,
      })
    );
  } else {
    topMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6ca150,
        roughness: 0.92,
        metalness: 0.0,
      })
    );
  }
  const topDisc = t.makeMesh(topGeo, topMat, false, true);
  topDisc.position.y = -0.02;
  stage.add(topDisc);

  // Soft contact shadow plane slightly above ground (y = 0.014) to prevent Z-fighting
  const shadowGeo = t.trackGeo(new THREE.PlaneGeometry(radius * 1.45, radius * 1.45));
  const shadowMat = t.trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.44,
    })
  );
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.014;
  stage.add(shadowPlane);

  return stage;
}

/**
 * Reusable composite 6-part Honey Jar (Lathe glass body, golden amber inner volume,
 * ribbed metallic brass lid, neck collar, curved paper label, honey gloss top).
 */
function buildHoneyJar(
  t: ReturnType<typeof createDioramaTracker>,
  textures: TextureBundle,
  isSoftwareGl: boolean,
  isHot = false,
  scale = 1
): THREE.Group {
  const jar = new THREE.Group();

  // Lathe glass silhouette (pivoted bottom at y=0)
  const jarPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.37, 0.09),
    new THREE.Vector2(0.38, 0.56),
    new THREE.Vector2(0.31, 0.72),
    new THREE.Vector2(0.24, 0.77),
    new THREE.Vector2(0.25, 0.86),
  ];
  const glassGeo = t.trackGeo(new THREE.LatheGeometry(jarPoints, 28));
  const glassMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 1.0,
      ior: 1.52,
      thickness: 0.25,
      clearcoat: 1.0,
      depthWrite: false,
    })
  );
  const glassMesh = t.makeMesh(glassGeo, glassMat, false, false);
  glassMesh.renderOrder = 3;
  jar.add(glassMesh);

  // Inner glowing golden / spicy-crimson honey liquid
  const honeyGeo = t.trackGeo(new THREE.CylinderGeometry(0.32, 0.31, 0.58, 24));
  const honeyMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isHot ? 0xc82818 : 0xe89c14,
      emissive: isHot ? 0x3b0802 : 0x3c2102,
      emissiveIntensity: 0.35,
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 0.9,
    })
  );
  const honeyCore = t.makeMesh(honeyGeo, honeyMat, true, true);
  honeyCore.position.y = 0.33;
  jar.add(honeyCore);

  // Curved front paper label
  const labelGeo = t.trackGeo(
    new THREE.CylinderGeometry(0.388, 0.388, 0.3, 24, 1, true, -Math.PI * 0.42, Math.PI * 0.84)
  );
  const labelMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      map: isHot ? textures.hotHoneyLabel : textures.honeyLabel,
      roughness: 0.78,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const labelMesh = t.makeMesh(labelGeo, labelMat, false, true);
  labelMesh.position.y = 0.36;
  jar.add(labelMesh);

  // Ribbed brushed-brass screw lid
  const lidGeo = t.trackGeo(new THREE.CylinderGeometry(0.275, 0.275, 0.15, 24));
  const lidMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: isHot ? 0x26201c : 0xd4a02b,
      roughness: 0.24,
      metalness: 0.88,
    })
  );
  const lid = t.makeMesh(lidGeo, lidMat, true, true);
  lid.position.y = 0.89;
  jar.add(lid);

  const capRingGeo = t.trackGeo(new THREE.TorusGeometry(0.275, 0.022, 10, 24));
  const capRing = t.makeMesh(capRingGeo, lidMat, true, false);
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = 0.83;
  jar.add(capRing);

  jar.scale.setScalar(scale);
  return jar;
}

/**
 * Reusable composite 6-part Bumblebee (striped body, head, antennae, flapping translucent wings).
 */
function buildBumblebee(t: ReturnType<typeof createDioramaTracker>): {
  group: THREE.Group;
  wingL: THREE.Mesh;
  wingR: THREE.Mesh;
} {
  const bee = new THREE.Group();
  const yellowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf6c31b, roughness: 0.42, metalness: 0.04 })
  );
  const darkMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x221610, roughness: 0.55, metalness: 0.08 })
  );
  const wingMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6f7ff,
      roughness: 0.12,
      metalness: 0.0,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    })
  );

  // Body + dark bands
  const bodyGeo = t.trackGeo(new THREE.SphereGeometry(0.14, 16, 12));
  bodyGeo.scale(1.35, 0.95, 0.95);
  bee.add(t.makeMesh(bodyGeo, yellowMat));

  const bandGeo = t.trackGeo(new THREE.TorusGeometry(0.125, 0.025, 8, 18));
  [-0.05, 0.04].forEach((x) => {
    const band = t.makeMesh(bandGeo, darkMat);
    band.rotation.y = Math.PI / 2;
    band.position.x = x;
    bee.add(band);
  });

  // Head
  const headGeo = t.trackGeo(new THREE.SphereGeometry(0.085, 12, 10));
  const head = t.makeMesh(headGeo, darkMat);
  head.position.set(0.18, 0.01, 0);
  bee.add(head);

  // Wings
  const wingGeo = t.trackGeo(new THREE.CircleGeometry(0.11, 14));
  wingGeo.scale(0.8, 1.35, 1);
  const wingL = t.makeMesh(wingGeo, wingMat, false, false);
  wingL.position.set(0.02, 0.13, 0.08);
  wingL.rotation.x = -0.6;
  bee.add(wingL);

  const wingR = t.makeMesh(wingGeo, wingMat, false, false);
  wingR.position.set(0.02, 0.13, -0.08);
  wingR.rotation.x = 0.6;
  bee.add(wingR);

  return { group: bee, wingL, wingR };
}

/**
 * Reusable composite Sunflower (curved TubeGeometry stem, leaves, center seed disk, ring of petals).
 */
function buildSunflower(
  t: ReturnType<typeof createDioramaTracker>,
  height = 1.15
): THREE.Group {
  const flower = new THREE.Group();
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, height * 0.45, 0.04),
    new THREE.Vector3(-0.02, height, 0.02),
  ]);
  const stemGeo = t.trackGeo(new THREE.TubeGeometry(stemCurve, 12, 0.036, 8, false));
  const greenMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2d7a44, roughness: 0.78, metalness: 0.0 })
  );
  flower.add(t.makeMesh(stemGeo, greenMat));

  // Two leaves
  const leafGeo = t.trackGeo(new THREE.ConeGeometry(0.11, 0.28, 6));
  leafGeo.scale(1, 1, 0.25);
  const leaf1 = t.makeMesh(leafGeo, greenMat);
  leaf1.position.set(0.13, height * 0.45, 0.04);
  leaf1.rotation.z = -1.1;
  flower.add(leaf1);

  const leaf2 = t.makeMesh(leafGeo, greenMat);
  leaf2.position.set(-0.09, height * 0.62, 0.02);
  leaf2.rotation.z = 1.15;
  flower.add(leaf2);

  // Flower head tilted gently toward viewer
  const head = new THREE.Group();
  head.position.set(-0.02, height, 0.02);
  head.rotation.x = 0.35;

  const centerGeo = t.trackGeo(new THREE.CylinderGeometry(0.14, 0.15, 0.07, 18));
  const centerMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b2a14, roughness: 0.92, metalness: 0.0 })
  );
  const center = t.makeMesh(centerGeo, centerMat);
  center.rotation.x = Math.PI / 2;
  head.add(center);

  const petalGeo = t.trackGeo(new THREE.ConeGeometry(0.055, 0.19, 6));
  petalGeo.scale(1, 1, 0.35);
  const petalMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7c21b, roughness: 0.52, metalness: 0.02 })
  );
  const petalCount = 12;
  for (let i = 0; i < petalCount; i++) {
    const a = (i / petalCount) * Math.PI * 2;
    const petal = t.makeMesh(petalGeo, petalMat);
    petal.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0);
    petal.rotation.z = a - Math.PI / 2;
    head.add(petal);
  }
  flower.add(head);
  return flower;
}

/**
 * Reusable wooden market crate with side slats and corner posts.
 */
function buildWoodCrate(
  t: ReturnType<typeof createDioramaTracker>,
  textures: TextureBundle,
  w = 1.1,
  h = 0.56,
  d = 0.82
): THREE.Group {
  const crate = new THREE.Group();
  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.woodGrain,
      bumpMap: textures.woodBump,
      bumpScale: 0.025,
      roughness: 0.78,
      metalness: 0.02,
    })
  );
  const darkWoodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c4e24, roughness: 0.85, metalness: 0.02 })
  );

  // Floor panel
  const base = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(w, 0.06, d)), darkWoodMat);
  base.position.y = 0.03;
  crate.add(base);

  // 4 corner posts
  const postGeo = t.trackGeo(new THREE.BoxGeometry(0.08, h, 0.08));
  [
    [-w / 2 + 0.04, -d / 2 + 0.04],
    [w / 2 - 0.04, -d / 2 + 0.04],
    [-w / 2 + 0.04, d / 2 - 0.04],
    [w / 2 - 0.04, d / 2 - 0.04],
  ].forEach(([px, pz]) => {
    const p = t.makeMesh(postGeo, darkWoodMat);
    p.position.set(px, h / 2, pz);
    crate.add(p);
  });

  // Front/Back slats (2 tiers)
  const fbSlatGeo = t.trackGeo(new THREE.BoxGeometry(w + 0.02, h * 0.36, 0.045));
  const lrSlatGeo = t.trackGeo(new THREE.BoxGeometry(0.045, h * 0.36, d + 0.02));
  [h * 0.26, h * 0.72].forEach((sy) => {
    const front = t.makeMesh(fbSlatGeo, woodMat);
    front.position.set(0, sy, d / 2 - 0.02);
    crate.add(front);
    const back = t.makeMesh(fbSlatGeo, woodMat);
    back.position.set(0, sy, -d / 2 + 0.02);
    crate.add(back);
    const left = t.makeMesh(lrSlatGeo, woodMat);
    left.position.set(-w / 2 + 0.02, sy, 0);
    crate.add(left);
    const right = t.makeMesh(lrSlatGeo, woodMat);
    right.position.set(w / 2 - 0.02, sy, 0);
    crate.add(right);
  });

  return crate;
}

/**
 * Reusable composite 4-pole Market Tent (used in both Booth & Storm scenes).
 */
function buildMarketTent(
  t: ReturnType<typeof createDioramaTracker>,
  textures: TextureBundle,
  stripeColorHex: number,
  showSign: boolean
): { group: THREE.Group; valance: THREE.Group } {
  const tent = new THREE.Group();
  const poleMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.35, metalness: 0.78 })
  );
  const accentMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: stripeColorHex, roughness: 0.8, metalness: 0.02 })
  );
  const creamMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff8ea, roughness: 0.85, metalness: 0.0 })
  );
  const weightMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.55, metalness: 0.65 })
  );

  // 4 corner poles + cast-iron canopy weights
  const poleGeo = t.trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 1.55, 10));
  const weightGeo = t.trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 12));
  const dx = 1.05;
  const dz = 0.8;
  [
    [-dx, -dz],
    [dx, -dz],
    [-dx, dz],
    [dx, dz],
  ].forEach(([px, pz]) => {
    const pole = t.makeMesh(poleGeo, poleMat);
    pole.position.set(px, 0.775, pz);
    tent.add(pole);

    const w = t.makeMesh(weightGeo, weightMat);
    w.position.set(px, 0.07, pz);
    tent.add(w);
  });

  // Pitched pyramid canopy roof
  const roofGeo = t.trackGeo(new THREE.ConeGeometry(1.52, 0.75, 4));
  const roof = t.makeMesh(roofGeo, accentMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.06, 1, 0.82);
  roof.position.y = 1.88;
  tent.add(roof);

  // White contrasting stripe cap overlay
  const capGeo = t.trackGeo(new THREE.ConeGeometry(0.74, 0.38, 4));
  const cap = t.makeMesh(capGeo, creamMat);
  cap.rotation.y = Math.PI / 4;
  cap.scale.set(1.06, 1, 0.82);
  cap.position.y = 2.08;
  tent.add(cap);

  // Valance skirt (grouped so storm scene can flutter it!)
  const valance = new THREE.Group();
  valance.position.y = 1.46;
  const stripW = (dx * 2 + 0.12) / 5;
  for (let i = 0; i < 5; i++) {
    const seg = t.makeMesh(
      t.trackGeo(new THREE.BoxGeometry(stripW, 0.2, 0.05)),
      i % 2 === 0 ? accentMat : creamMat
    );
    seg.position.set(-dx + stripW * (i + 0.5) - 0.06, 0, dz + 0.03);
    valance.add(seg);

    const segBack = t.makeMesh(
      t.trackGeo(new THREE.BoxGeometry(stripW, 0.2, 0.05)),
      i % 2 === 0 ? accentMat : creamMat
    );
    segBack.position.set(-dx + stripW * (i + 0.5) - 0.06, 0, -dz - 0.03);
    valance.add(segBack);
  }
  tent.add(valance);

  // Optional Jessica Farms hanging wooden banner
  if (showSign) {
    const signGeo = t.trackGeo(new THREE.BoxGeometry(1.5, 0.38, 0.06));
    const signMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.boothSign,
        roughness: 0.6,
        metalness: 0.05,
      })
    );
    const sign = t.makeMesh(signGeo, signMat);
    sign.position.set(0, 1.38, dz + 0.09);
    tent.add(sign);
  }

  return { group: tent, valance };
}

/**
 * Main factory building any of the 12 rich procedural 3D Card Dioramas.
 */
export function buildCardDiorama(
  sceneId: CardSceneId,
  textures: TextureBundle,
  isSoftwareGl: boolean
): BuiltDiorama {
  const t = createDioramaTracker();
  const root = new THREE.Group();

  let updateFn: (dt: number, elapsed: number) => void = () => {};

  switch (sceneId) {
    // === 1. GOLDEN APIARY & HONEY HARVEST ===
    case 'honey_harvest': {
      root.add(buildGroundStage(t, textures, 'meadow'));

      // Langstroth Wooden Beehive (6 parts)
      const hive = new THREE.Group();
      hive.position.set(-0.62, 0, -0.25);
      hive.rotation.y = 0.28;
      const hiveWoodMat = t.trackMat(
        new THREE.MeshStandardMaterial({
          map: textures.woodGrain,
          bumpMap: textures.woodBump,
          bumpScale: 0.02,
          roughness: 0.78,
          metalness: 0.02,
        })
      );
      const creamBoxMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfaf0d7, roughness: 0.72, metalness: 0.02 })
      );
      const roofMetalMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.82 })
      );
      // Base stand
      const stand = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.95, 0.16, 0.85)), hiveWoodMat);
      stand.position.y = 0.08;
      hive.add(stand);
      // Brood box + honey super
      const box1 = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.88, 0.44, 0.78)), creamBoxMat);
      box1.position.y = 0.38;
      hive.add(box1);
      const box2 = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.88, 0.36, 0.78)), hiveWoodMat);
      box2.position.y = 0.8;
      hive.add(box2);
      // Landing board
      const entrance = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.45, 0.05, 0.18)), hiveWoodMat);
      entrance.position.set(0, 0.17, 0.44);
      hive.add(entrance);
      // Galvanized lid
      const lid = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.98, 0.1, 0.88)), roofMetalMat);
      lid.position.y = 1.03;
      hive.add(lid);
      root.add(hive);

      // Hero Glass Honey Jar
      const heroJar = buildHoneyJar(t, textures, isSoftwareGl, false, 1.15);
      heroJar.position.set(0.62, 0, 0.25);
      heroJar.rotation.y = -0.35;
      root.add(heroJar);

      // Turned wooden honey dipper leaning beside the jar
      const dipper = new THREE.Group();
      const dipPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.04, 0.02),
        new THREE.Vector2(0.035, 0.55),
        new THREE.Vector2(0.11, 0.62),
        new THREE.Vector2(0.07, 0.67),
        new THREE.Vector2(0.12, 0.72),
        new THREE.Vector2(0.07, 0.77),
        new THREE.Vector2(0.1, 0.82),
        new THREE.Vector2(0.0, 0.87),
      ];
      const dipMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xc98a44, roughness: 0.52, metalness: 0.05 })
      );
      const dipMesh = t.makeMesh(t.trackGeo(new THREE.LatheGeometry(dipPts, 18)), dipMat);
      dipper.add(dipMesh);
      dipper.position.set(1.18, 0.04, 0.48);
      dipper.rotation.z = 0.42;
      root.add(dipper);

      // Sunflower accent behind hive
      const flower = buildSunflower(t, 1.35);
      flower.position.set(-1.15, 0, 0.45);
      root.add(flower);

      // Two animated buzzing bumblebees
      const bee1 = buildBumblebee(t);
      const bee2 = buildBumblebee(t);
      bee2.group.scale.setScalar(0.82);
      root.add(bee1.group, bee2.group);

      updateFn = (_dt, elapsed) => {
        bee1.group.position.set(
          Math.cos(elapsed * 1.45) * 1.05,
          1.35 + Math.sin(elapsed * 2.9) * 0.16,
          Math.sin(elapsed * 1.45) * 0.85
        );
        bee1.group.rotation.y = -elapsed * 1.45 + Math.PI / 2;
        bee1.wingL.rotation.x = -0.5 + Math.sin(elapsed * 34) * 0.48;
        bee1.wingR.rotation.x = 0.5 - Math.sin(elapsed * 34) * 0.48;

        bee2.group.position.set(
          Math.cos(-elapsed * 1.15 + 1.8) * 0.9,
          1.55 + Math.cos(elapsed * 2.4) * 0.14,
          Math.sin(-elapsed * 1.15 + 1.8) * 0.9
        );
        bee2.group.rotation.y = elapsed * 1.15 - Math.PI / 2;
        bee2.wingL.rotation.x = -0.5 + Math.cos(elapsed * 38) * 0.48;
        bee2.wingR.rotation.x = 0.5 - Math.cos(elapsed * 38) * 0.48;

        flower.rotation.z = Math.sin(elapsed * 1.5) * 0.04;
      };
      break;
    }

    // === 2. JESSICA FARMS STRIPED BOOTH ===
    case 'market_booth': {
      root.add(buildGroundStage(t, textures, 'cobble', 2.2));
      const { group: tent } = buildMarketTent(t, textures, 0x1e6b42, true);
      root.add(tent);

      // Wooden counter table + cloth
      const counterMat = t.trackMat(
        new THREE.MeshStandardMaterial({
          map: textures.woodGrain,
          bumpMap: textures.woodBump,
          bumpScale: 0.02,
          roughness: 0.72,
          metalness: 0.02,
        })
      );
      const counter = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(1.82, 0.62, 0.58)), counterMat);
      counter.position.set(0, 0.31, 0.28);
      root.add(counter);

      // Top counter ledge
      const ledgeMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf4dca8, roughness: 0.55, metalness: 0.04 })
      );
      const ledge = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(1.9, 0.06, 0.66)), ledgeMat);
      ledge.position.set(0, 0.65, 0.28);
      root.add(ledge);

      // 4 miniature honey & hot honey jars displayed on table
      [-0.58, -0.2, 0.2, 0.58].forEach((jx, idx) => {
        const j = buildHoneyJar(t, textures, isSoftwareGl, idx === 2, 0.42);
        j.position.set(jx, 0.68, 0.32);
        root.add(j);
      });

      // Miniature chalkboard sign on right front
      const chalkBoard = t.makeMesh(
        t.trackGeo(new THREE.BoxGeometry(0.45, 0.64, 0.04)),
        t.trackMat(
          new THREE.MeshStandardMaterial({ map: textures.chalkboardSign, roughness: 0.85 })
        )
      );
      chalkBoard.position.set(1.26, 0.31, 0.72);
      chalkBoard.rotation.set(-0.18, -0.4, 0);
      root.add(chalkBoard);

      // Potted sunflower on left front
      const sunL = buildSunflower(t, 1.05);
      sunL.position.set(-1.26, 0, 0.72);
      root.add(sunL);

      updateFn = (_dt, elapsed) => {
        sunL.rotation.z = Math.sin(elapsed * 1.6) * 0.045;
      };
      break;
    }

    // === 3. STORM & WIND SQUALL ===
    case 'storm_weather': {
      root.add(buildGroundStage(t, textures, 'cobble', 2.2));
      const { group: tent, valance } = buildMarketTent(t, textures, 0xc73a2b, false);
      root.add(tent);

      // Table with jars inside
      const table = t.makeMesh(
        t.trackGeo(new THREE.BoxGeometry(1.5, 0.56, 0.52)),
        t.trackMat(new THREE.MeshStandardMaterial({ map: textures.woodGrain, roughness: 0.75 }))
      );
      table.position.set(0, 0.28, 0.1);
      root.add(table);

      const jar = buildHoneyJar(t, textures, isSoftwareGl, false, 0.45);
      jar.position.set(-0.25, 0.56, 0.12);
      root.add(jar);

      // Sculpted dark storm cloud cluster overhead
      const cloudGroup = new THREE.Group();
      cloudGroup.position.set(0, 2.72, 0);
      const cloudMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x5c6878, roughness: 0.92, metalness: 0.02 })
      );
      const puffPositions: Array<[number, number, number, number]> = [
        [0, 0.1, 0, 0.52],
        [-0.5, -0.02, 0.1, 0.42],
        [0.52, 0.0, -0.05, 0.45],
        [-0.22, 0.22, -0.18, 0.38],
        [0.26, 0.18, 0.16, 0.36],
      ];
      puffPositions.forEach(([x, y, z, r]) => {
        const puff = t.makeMesh(t.trackGeo(new THREE.SphereGeometry(r, 16, 12)), cloudMat, false, false);
        puff.position.set(x, y, z);
        cloudGroup.add(puff);
      });
      root.add(cloudGroup);

      // Golden lightning bolt tucked under cloud
      const boltShape = new THREE.Shape();
      boltShape.moveTo(0, 0.35);
      boltShape.lineTo(-0.14, 0.04);
      boltShape.lineTo(0.02, 0.04);
      boltShape.lineTo(-0.08, -0.32);
      boltShape.lineTo(0.16, 0.08);
      boltShape.lineTo(0.0, 0.08);
      boltShape.closePath();
      const boltGeo = t.trackGeo(
        new THREE.ExtrudeGeometry(boltShape, { depth: 0.05, bevelEnabled: false })
      );
      const boltMat = t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xfacc15,
          emissiveIntensity: 1.4,
          roughness: 0.2,
        })
      );
      const bolt = t.makeMesh(boltGeo, boltMat, false, false);
      bolt.position.set(0.45, 2.25, 0.25);
      root.add(bolt);

      // InstancedMesh raindrops (56 falling slanted droplets, zero GC!)
      const dropCount = 56;
      const dropGeo = t.trackGeo(new THREE.CylinderGeometry(0.012, 0.016, 0.22, 6));
      const dropMat = t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x93c5fd,
          roughness: 0.15,
          metalness: 0.1,
          transparent: true,
          opacity: 0.78,
        })
      );
      const drops = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
      drops.frustumCulled = false;
      const dropSeeds = Array.from({ length: dropCount }).map((_, idx) => ({
        x: ((idx * 37) % 100) / 100 * 3.0 - 1.5,
        z: ((idx * 73) % 100) / 100 * 2.6 - 1.3,
        phase: (idx * 0.23) % 1,
        speed: 1.5 + (idx % 5) * 0.25,
      }));
      root.add(drops);

      updateFn = (_dt, elapsed) => {
        cloudGroup.position.x = Math.sin(elapsed * 0.7) * 0.18;
        valance.rotation.x = Math.sin(elapsed * 5.2) * 0.08;
        const flash = Math.sin(elapsed * 3.4) > 0.92;
        bolt.visible = flash;

        for (let i = 0; i < dropCount; i++) {
          const s = dropSeeds[i];
          const progress = (elapsed * s.speed + s.phase) % 1;
          const y = 2.55 - progress * 2.45;
          _dummy.position.set(s.x - progress * 0.35, y, s.z);
          _dummy.rotation.set(0, 0, -0.15);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          drops.setMatrixAt(i, _dummy.matrix);
        }
        drops.instanceMatrix.needsUpdate = true;
      };
      break;
    }

    // === 4. VINTAGE FARM DELIVERY TRUCK ===
    case 'delivery_truck': {
      root.add(buildGroundStage(t, textures, 'cobble', 2.2));
      const truck = new THREE.Group();

      const paintMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x2563eb,
          roughness: 0.24,
          metalness: 0.35,
          clearcoat: 0.95,
          clearcoatRoughness: 0.12,
        })
      );
      const chromeMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.94 })
      );
      const glassMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xdbeafe,
          roughness: 0.08,
          metalness: 0.1,
          transparent: true,
          opacity: 0.7,
        })
      );
      const tireMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.9, metalness: 0.05 })
      );
      const headlightMat = t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: 1.2,
          roughness: 0.2,
        })
      );

      // Chassis frame
      const chassis = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(2.35, 0.24, 1.06)), tireMat);
      chassis.position.set(0, 0.34, 0);
      truck.add(chassis);

      // Cab lower body & hood
      const hood = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.74, 0.44, 1.04)), paintMat);
      hood.position.set(0.84, 0.62, 0);
      truck.add(hood);

      const cab = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.76, 0.92, 1.04)), paintMat);
      cab.position.set(0.18, 0.88, 0);
      truck.add(cab);

      // Windshield & side windows
      const wind = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.38, 0.88)), glassMat);
      wind.position.set(0.56, 1.04, 0);
      truck.add(wind);

      const sideWin = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.54, 0.36, 1.08)), glassMat);
      sideWin.position.set(0.18, 1.04, 0);
      truck.add(sideWin);

      // Chrome grille & bumper + headlights
      const bumper = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.14, 0.14, 1.16)), chromeMat);
      bumper.position.set(1.24, 0.38, 0);
      truck.add(bumper);

      const grille = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.26, 0.6)), chromeMat);
      grille.position.set(1.22, 0.6, 0);
      truck.add(grille);

      const hlGeo = t.trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 14));
      [-0.36, 0.36].forEach((z) => {
        const hl = t.makeMesh(hlGeo, headlightMat);
        hl.rotation.z = Math.PI / 2;
        hl.position.set(1.22, 0.62, z);
        truck.add(hl);
      });

      // Wooden cargo bed packed with honey crate + jars!
      const cargoCrate = buildWoodCrate(t, textures, 1.08, 0.56, 0.98);
      cargoCrate.position.set(-0.68, 0.46, 0);
      truck.add(cargoCrate);

      const jar1 = buildHoneyJar(t, textures, isSoftwareGl, false, 0.42);
      jar1.position.set(-0.54, 0.52, -0.18);
      truck.add(jar1);
      const jar2 = buildHoneyJar(t, textures, isSoftwareGl, true, 0.42);
      jar2.position.set(-0.82, 0.52, 0.16);
      truck.add(jar2);

      // 4 rotating wheels with chrome hubcaps
      const wheelGeo = t.trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 20));
      const hubGeo = t.trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 16));
      const wheels: THREE.Group[] = [];
      [
        [0.75, 0.55],
        [0.75, -0.55],
        [-0.72, 0.55],
        [-0.72, -0.55],
      ].forEach(([wx, wz]) => {
        const wGroup = new THREE.Group();
        const tire = t.makeMesh(wheelGeo, tireMat);
        tire.rotation.x = Math.PI / 2;
        wGroup.add(tire);
        const hub = t.makeMesh(hubGeo, chromeMat);
        hub.rotation.x = Math.PI / 2;
        wGroup.add(hub);
        wGroup.position.set(wx, 0.28, wz);
        truck.add(wGroup);
        wheels.push(wGroup);
      });

      truck.rotation.y = -0.35;
      root.add(truck);

      updateFn = (dt, elapsed) => {
        truck.position.y = Math.abs(Math.sin(elapsed * 6.5)) * 0.025;
        wheels.forEach((w) => {
          w.rotation.z -= dt * 3.8;
        });
      };
      break;
    }

    // === 5. HEIRLOOM HARVEST & SUNFLOWERS ===
    case 'sunny_farm': {
      root.add(buildGroundStage(t, textures, 'meadow'));
      const crate = buildWoodCrate(t, textures, 1.25, 0.54, 0.92);
      crate.position.set(0.12, 0, 0.18);
      crate.rotation.y = -0.18;
      root.add(crate);

      // Heirloom tomatoes, sweet corn & greens tucked in crate
      const redMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({ color: 0xdc3222, roughness: 0.18, clearcoat: 0.8 })
      );
      const yellowMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf4c425, roughness: 0.48 })
      );
      const greenMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x2a7d46, roughness: 0.72 })
      );
      const tomGeo = t.trackGeo(new THREE.SphereGeometry(0.18, 16, 12));
      tomGeo.scale(1, 0.85, 1);
      [
        [-0.28, 0.44, 0.12],
        [0.05, 0.48, 0.22],
        [-0.1, 0.46, -0.14],
        [0.34, 0.42, 0.08],
      ].forEach(([x, y, z]) => {
        const tom = t.makeMesh(tomGeo, redMat);
        tom.position.set(x, y, z);
        crate.add(tom);
      });

      const cornGeo = t.trackGeo(new THREE.CapsuleGeometry(0.09, 0.34, 8, 12));
      const corn1 = t.makeMesh(cornGeo, yellowMat);
      corn1.position.set(0.28, 0.56, -0.14);
      corn1.rotation.set(0.4, 0.2, -0.5);
      crate.add(corn1);

      const leafPile = t.makeMesh(t.trackGeo(new THREE.DodecahedronGeometry(0.22, 1)), greenMat);
      leafPile.position.set(-0.32, 0.48, -0.18);
      crate.add(leafPile);

      // Two tall swaying sunflowers behind the crate
      const sf1 = buildSunflower(t, 1.55);
      sf1.position.set(-0.78, 0, -0.45);
      const sf2 = buildSunflower(t, 1.25);
      sf2.position.set(0.85, 0, -0.52);
      root.add(sf1, sf2);

      // Radiant sun halo hovering softly above
      const sunGroup = new THREE.Group();
      sunGroup.position.set(-0.15, 2.05, -0.8);
      const sunMat = t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.8,
          roughness: 0.25,
        })
      );
      sunGroup.add(t.makeMesh(t.trackGeo(new THREE.SphereGeometry(0.26, 20, 16)), sunMat, false, false));
      const rayGeo = t.trackGeo(new THREE.ConeGeometry(0.05, 0.2, 6));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const ray = t.makeMesh(rayGeo, sunMat, false, false);
        ray.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0);
        ray.rotation.z = a - Math.PI / 2;
        sunGroup.add(ray);
      }
      root.add(sunGroup);

      updateFn = (dt, elapsed) => {
        sunGroup.rotation.z += dt * 0.45;
        sf1.rotation.z = Math.sin(elapsed * 1.4) * 0.05;
        sf2.rotation.z = Math.cos(elapsed * 1.3) * 0.05;
      };
      break;
    }

    // === 6. VIRAL SOCIAL MEDIA & PRESS SPOTLIGHT ===
    case 'viral_social': {
      root.add(buildGroundStage(t, textures, 'stone'));

      // Smartphone on tripod stand
      const phoneGroup = new THREE.Group();
      phoneGroup.position.set(-0.32, 0, 0.05);
      phoneGroup.rotation.y = 0.28;

      const metalMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.26, metalness: 0.86 })
      );
      const legGeo = t.trackGeo(new THREE.CylinderGeometry(0.025, 0.02, 0.55, 8));
      [0, 2.1, 4.2].forEach((a) => {
        const leg = t.makeMesh(legGeo, metalMat);
        leg.position.set(Math.cos(a) * 0.18, 0.24, Math.sin(a) * 0.18);
        leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
        phoneGroup.add(leg);
      });

      const body = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.76, 1.38, 0.09)), metalMat);
      body.position.y = 1.08;
      phoneGroup.add(body);

      const screen = t.makeMesh(
        t.trackGeo(new THREE.PlaneGeometry(0.68, 1.28)),
        t.trackMat(
          new THREE.MeshStandardMaterial({
            map: textures.reelScreen,
            emissive: 0xffffff,
            emissiveMap: textures.reelScreen,
            emissiveIntensity: 0.42,
            roughness: 0.18,
          })
        ),
        false,
        false
      );
      screen.position.set(0, 1.08, 0.048);
      phoneGroup.add(screen);
      root.add(phoneGroup);

      // Glowing Ring Light behind phone
      const ringLight = t.makeMesh(
        t.trackGeo(new THREE.TorusGeometry(0.42, 0.045, 12, 32)),
        t.trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xfff3c4,
            emissiveIntensity: 1.1,
            roughness: 0.15,
          })
        ),
        false,
        false
      );
      ringLight.position.set(-0.68, 1.32, -0.45);
      ringLight.rotation.y = 0.45;
      root.add(ringLight);

      // Hero Hot Honey bottle featured in the reel!
      const hotJar = buildHoneyJar(t, textures, isSoftwareGl, true, 0.96);
      hotJar.position.set(0.65, 0, 0.25);
      hotJar.rotation.y = -0.4;
      root.add(hotJar);

      // Floating viral star/heart gems rising gently
      const gemMat1 = t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0x7f1d1d,
          emissiveIntensity: 0.4,
          roughness: 0.2,
          metalness: 0.25,
        })
      );
      const gemMat2 = t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0x854d0e,
          emissiveIntensity: 0.35,
          roughness: 0.2,
          metalness: 0.7,
        })
      );
      const gemGeo = t.trackGeo(new THREE.OctahedronGeometry(0.12, 0));
      const floaters = Array.from({ length: 5 }).map((_, i) => {
        const m = t.makeMesh(gemGeo, i % 2 === 0 ? gemMat1 : gemMat2);
        root.add(m);
        return {
          mesh: m,
          x: -0.7 + i * 0.38,
          z: 0.45 - (i % 3) * 0.25,
          phase: i * 1.1,
        };
      });

      updateFn = (dt, elapsed) => {
        hotJar.rotation.y += dt * 0.6;
        floaters.forEach((f) => {
          f.mesh.position.set(
            f.x,
            1.45 + Math.sin(elapsed * 2.1 + f.phase) * 0.22,
            f.z
          );
          f.mesh.rotation.y = elapsed * 1.8 + f.phase;
        });
      };
      break;
    }

    // === 7. CUSTOMER RUSH PLAZA ===
    case 'customer_rush': {
      root.add(buildGroundStage(t, textures, 'cobble', 2.2));

      // Tasting table in front
      const counter = t.makeMesh(
        t.trackGeo(new THREE.BoxGeometry(1.5, 0.58, 0.5)),
        t.trackMat(new THREE.MeshStandardMaterial({ map: textures.woodGrain, roughness: 0.72 }))
      );
      counter.position.set(0, 0.29, -0.62);
      root.add(counter);

      const jar = buildHoneyJar(t, textures, isSoftwareGl, false, 0.46);
      jar.position.set(-0.32, 0.58, -0.6);
      root.add(jar);
      const jar2 = buildHoneyJar(t, textures, isSoftwareGl, true, 0.46);
      jar2.position.set(0.32, 0.58, -0.6);
      root.add(jar2);

      // 5 Composite Stylized Shoppers bobbing eagerly toward counter
      const shirtColors = [0xc73a2b, 0x1e6b42, 0x2563eb, 0xd97706, 0x7c3aed];
      const skinMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf2c6a0, roughness: 0.65 })
      );
      const hatMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xe6c37b, roughness: 0.8 })
      );
      const toteMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf7ecd6, roughness: 0.85 })
      );
      const shoppers: Array<{ group: THREE.Group; phase: number; baseZ: number }> = [];

      shirtColors.forEach((hex, idx) => {
        const s = new THREE.Group();
        const bodyMat = t.trackMat(
          new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62 })
        );
        const legMat = t.trackMat(
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
        );

        // Legs
        const legGeo = t.trackGeo(new THREE.CylinderGeometry(0.06, 0.055, 0.34, 10));
        const l1 = t.makeMesh(legGeo, legMat);
        l1.position.set(-0.08, 0.17, 0);
        const l2 = t.makeMesh(legGeo, legMat);
        l2.position.set(0.08, 0.17, 0);
        s.add(l1, l2);

        // Torso
        const torso = t.makeMesh(
          t.trackGeo(new THREE.CylinderGeometry(0.15, 0.18, 0.42, 14)),
          bodyMat
        );
        torso.position.y = 0.52;
        s.add(torso);

        // Head
        const head = t.makeMesh(t.trackGeo(new THREE.SphereGeometry(0.14, 14, 12)), skinMat);
        head.position.y = 0.87;
        s.add(head);

        // Market sunhat on alternating shoppers
        if (idx % 2 === 0) {
          const brim = t.makeMesh(t.trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 16)), hatMat);
          brim.position.y = 0.97;
          const crown = t.makeMesh(t.trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 0.1, 14)), hatMat);
          crown.position.y = 1.03;
          s.add(brim, crown);
        }

        // Canvas tote bag
        const tote = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.1, 0.24, 0.22)), toteMat);
        tote.position.set(0.21, 0.42, 0.04);
        s.add(tote);

        const row = idx < 3 ? 0 : 1;
        const col = idx < 3 ? idx - 1 : idx - 3.5;
        const baseZ = 0.28 + row * 0.68;
        s.position.set(col * 0.72, 0, baseZ);
        s.rotation.y = Math.PI;
        root.add(s);
        shoppers.push({ group: s, phase: idx * 1.15, baseZ });
      });

      // Floating gold coins above counter
      const coinGeo = t.trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.035, 18));
      const coinMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.2, metalness: 0.92 })
      );
      const coins = [0, 1, 2].map((i) => {
        const c = t.makeMesh(coinGeo, coinMat);
        c.rotation.x = Math.PI / 2;
        c.position.set((i - 1) * 0.45, 1.45, -0.58);
        root.add(c);
        return c;
      });

      updateFn = (dt, elapsed) => {
        shoppers.forEach((sh) => {
          sh.group.position.y = Math.abs(Math.sin(elapsed * 4.2 + sh.phase)) * 0.11;
          sh.group.position.z = sh.baseZ + Math.sin(elapsed * 2.1 + sh.phase) * 0.06;
        });
        coins.forEach((c, idx) => {
          c.rotation.z += dt * 2.4;
          c.position.y = 1.38 + Math.sin(elapsed * 2.5 + idx) * 0.14;
        });
      };
      break;
    }

    // === 8. MARKET BREAK COFFEE & SOURDOUGH ===
    case 'coffee_break': {
      root.add(buildGroundStage(t, textures, 'wood', 1.95));

      // Ceramic coffee mug (LatheGeometry + TubeGeometry handle + latte foam disc)
      const mugGroup = new THREE.Group();
      mugGroup.position.set(-0.35, 0, 0.08);
      const mugPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.36, 0.0),
        new THREE.Vector2(0.42, 0.12),
        new THREE.Vector2(0.44, 0.72),
        new THREE.Vector2(0.41, 0.78),
        new THREE.Vector2(0.36, 0.76),
        new THREE.Vector2(0.35, 0.64),
      ];
      const mugMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x8a2e25,
          roughness: 0.18,
          metalness: 0.05,
          clearcoat: 0.9,
        })
      );
      mugGroup.add(t.makeMesh(t.trackGeo(new THREE.LatheGeometry(mugPts, 28)), mugMat));

      // Handle
      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.41, 0.62, 0),
        new THREE.Vector3(0.68, 0.58, 0),
        new THREE.Vector3(0.66, 0.25, 0),
        new THREE.Vector3(0.39, 0.2, 0),
      ]);
      mugGroup.add(
        t.makeMesh(t.trackGeo(new THREE.TubeGeometry(handleCurve, 18, 0.055, 10, false)), mugMat)
      );

      // Latte art surface
      const coffeeTop = t.makeMesh(
        t.trackGeo(new THREE.CircleGeometry(0.37, 24)),
        t.trackMat(new THREE.MeshStandardMaterial({ map: textures.latteArt, roughness: 0.28 })),
        false,
        true
      );
      coffeeTop.rotation.x = -Math.PI / 2;
      coffeeTop.position.y = 0.68;
      mugGroup.add(coffeeTop);
      root.add(mugGroup);

      // Rising animated steam rings
      const steamMat = t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfffdf8,
          transparent: true,
          opacity: 0.36,
          roughness: 1,
          depthWrite: false,
        })
      );
      const steamGeo = t.trackGeo(new THREE.SphereGeometry(0.11, 10, 8));
      const steams = [0, 1, 2, 3].map((i) => {
        const s = t.makeMesh(steamGeo, steamMat, false, false);
        root.add(s);
        return { mesh: s, phase: i * 0.25 };
      });

      // Porcelain plate + warm honey sourdough loaf
      const plateMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({ color: 0xfffcf5, roughness: 0.2, clearcoat: 0.7 })
      );
      const plate = t.makeMesh(t.trackGeo(new THREE.CylinderGeometry(0.56, 0.44, 0.07, 28)), plateMat);
      plate.position.set(0.62, 0.035, 0.16);
      root.add(plate);

      const breadGeo = t.trackGeo(new THREE.SphereGeometry(0.38, 20, 14));
      breadGeo.scale(1.15, 0.62, 0.85);
      const breadMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xc27732, roughness: 0.84, metalness: 0.0 })
      );
      const loaf = t.makeMesh(breadGeo, breadMat);
      loaf.position.set(0.62, 0.22, 0.16);
      root.add(loaf);

      updateFn = (_dt, elapsed) => {
        steams.forEach((st) => {
          const p = (elapsed * 0.42 + st.phase) % 1;
          st.mesh.position.set(
            -0.35 + Math.sin(elapsed * 2 + st.phase * 6) * 0.12,
            0.82 + p * 0.95,
            0.08 + Math.cos(elapsed * 1.7 + st.phase * 6) * 0.08
          );
          st.mesh.scale.setScalar(0.65 + p * 0.9);
        });
      };
      break;
    }

    // === 9. MARKET CHAMPION TROPHY ===
    case 'market_trophy': {
      root.add(buildGroundStage(t, textures, 'stone', 1.95));
      const trophy = new THREE.Group();

      const walnutMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x3b2212, roughness: 0.48, metalness: 0.06 })
      );
      const goldMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xf4c032,
          roughness: 0.16,
          metalness: 0.94,
          clearcoat: 0.5,
        })
      );

      // Stepped walnut pedestal + brass plaque
      const base1 = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.95, 0.26, 0.72)), walnutMat);
      base1.position.y = 0.13;
      trophy.add(base1);
      const base2 = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.76, 0.16, 0.58)), walnutMat);
      base2.position.y = 0.34;
      trophy.add(base2);

      const plaque = t.makeMesh(
        t.trackGeo(new THREE.PlaneGeometry(0.68, 0.2)),
        t.trackMat(
          new THREE.MeshStandardMaterial({
            map: textures.trophyPlaque,
            roughness: 0.28,
            metalness: 0.65,
          })
        ),
        false,
        false
      );
      plaque.position.set(0, 0.14, 0.365);
      trophy.add(plaque);

      // Sculpted LatheGeometry gold chalice
      const cupPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.28, 0.0),
        new THREE.Vector2(0.22, 0.08),
        new THREE.Vector2(0.08, 0.18),
        new THREE.Vector2(0.11, 0.42),
        new THREE.Vector2(0.08, 0.52),
        new THREE.Vector2(0.32, 0.66),
        new THREE.Vector2(0.48, 1.05),
        new THREE.Vector2(0.54, 1.24),
        new THREE.Vector2(0.47, 1.24),
        new THREE.Vector2(0.4, 0.95),
        new THREE.Vector2(0.0, 0.65),
      ];
      const cup = t.makeMesh(t.trackGeo(new THREE.LatheGeometry(cupPts, 32)), goldMat);
      cup.position.y = 0.42;
      trophy.add(cup);

      // Twin scrolled handles
      [-1, 1].forEach((dir) => {
        const hCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(dir * 0.48, 1.48, 0),
          new THREE.Vector3(dir * 0.78, 1.42, 0),
          new THREE.Vector3(dir * 0.74, 1.06, 0),
          new THREE.Vector3(dir * 0.36, 1.02, 0),
        ]);
        trophy.add(
          t.makeMesh(t.trackGeo(new THREE.TubeGeometry(hCurve, 18, 0.045, 10, false)), goldMat)
        );
      });
      root.add(trophy);

      // Stacked gold coins around pedestal
      const coinGeo = t.trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 18));
      const stacks: Array<[number, number, number]> = [
        [-0.86, 0.25, 4],
        [0.84, 0.32, 5],
        [0.92, -0.22, 3],
      ];
      stacks.forEach(([sx, sz, count]) => {
        for (let i = 0; i < count; i++) {
          const c = t.makeMesh(coinGeo, goldMat);
          c.position.set(sx + (i % 2) * 0.015, 0.02 + i * 0.042, sz);
          root.add(c);
        }
      });

      updateFn = (dt, elapsed) => {
        trophy.rotation.y = Math.sin(elapsed * 0.85) * 0.28;
        trophy.position.y = Math.sin(elapsed * 1.8) * 0.03;
      };
      break;
    }

    // === 10. MARKET FEE CLIPBOARD, STAMP & CASH BOX ===
    case 'market_fee': {
      root.add(buildGroundStage(t, textures, 'wood', 2.0));

      // Hardwood clipboard + paper permit
      const board = new THREE.Group();
      board.position.set(-0.32, 0.04, 0.1);
      board.rotation.set(-0.22, 0.28, 0);

      const woodMat = t.trackMat(
        new THREE.MeshStandardMaterial({ map: textures.woodGrain, roughness: 0.7 })
      );
      const chromeMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.9 })
      );

      const backing = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(1.06, 0.07, 1.42)), woodMat);
      board.add(backing);

      const paper = t.makeMesh(
        t.trackGeo(new THREE.BoxGeometry(0.92, 0.02, 1.24)),
        t.trackMat(new THREE.MeshStandardMaterial({ map: textures.permitReceipt, roughness: 0.88 }))
      );
      paper.position.y = 0.045;
      board.add(paper);

      const clip = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.42, 0.09, 0.16)), chromeMat);
      clip.position.set(0, 0.08, -0.62);
      board.add(clip);
      root.add(board);

      // Animated turned-wood rubber stamp
      const stamp = new THREE.Group();
      const stampPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.22, 0.0),
        new THREE.Vector2(0.22, 0.08),
        new THREE.Vector2(0.07, 0.16),
        new THREE.Vector2(0.06, 0.44),
        new THREE.Vector2(0.14, 0.56),
        new THREE.Vector2(0.11, 0.68),
        new THREE.Vector2(0.0, 0.72),
      ];
      const handleMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x9c5525, roughness: 0.46, metalness: 0.05 })
      );
      const rubberMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.85 })
      );
      stamp.add(t.makeMesh(t.trackGeo(new THREE.LatheGeometry(stampPts, 20)), handleMat));
      const pad = t.makeMesh(t.trackGeo(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 20)), rubberMat);
      pad.position.y = 0.02;
      stamp.add(pad);
      stamp.position.set(-0.24, 0.45, 0.28);
      root.add(stamp);

      // Enameled green steel cash box beside clipboard
      const boxGroup = new THREE.Group();
      boxGroup.position.set(0.72, 0, -0.18);
      boxGroup.rotation.y = -0.35;
      const tinMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x1e6b42, roughness: 0.34, metalness: 0.65 })
      );
      const boxBase = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.84, 0.34, 0.56)), tinMat);
      boxBase.position.y = 0.17;
      boxGroup.add(boxBase);
      const boxLid = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.86, 0.07, 0.58)), tinMat);
      boxLid.position.set(0, 0.54, -0.26);
      boxLid.rotation.x = -0.95;
      boxGroup.add(boxLid);
      const billMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 })
      );
      const bills = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.42, 0.08, 0.22)), billMat);
      bills.position.set(-0.12, 0.36, 0.02);
      boxGroup.add(bills);
      root.add(boxGroup);

      updateFn = (_dt, elapsed) => {
        const cycle = (elapsed * 0.9) % 1;
        // Smooth lift & brisk stamp press
        const lift = cycle < 0.72 ? 0.38 + Math.sin((cycle / 0.72) * Math.PI) * 0.24 : 0.14;
        stamp.position.y = THREE.MathUtils.lerp(stamp.position.y, lift, 0.25);
        stamp.rotation.z = cycle < 0.72 ? -0.14 : 0;
      };
      break;
    }

    // === 11. PRO VENDOR EQUIPMENT BENCH ===
    case 'equipment_gear': {
      root.add(buildGroundStage(t, textures, 'wood', 2.1));

      // Insulated cobalt cooler
      const cooler = new THREE.Group();
      cooler.position.set(-0.56, 0, -0.15);
      cooler.rotation.y = 0.32;
      const blueMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.36, metalness: 0.08 })
      );
      const whiteMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.05 })
      );
      const body = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.95, 0.62, 0.62)), blueMat);
      body.position.y = 0.31;
      cooler.add(body);
      const lid = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(1.0, 0.12, 0.66)), whiteMat);
      lid.position.y = 0.66;
      cooler.add(lid);
      const latch = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.14, 0.16, 0.06)), whiteMat);
      latch.position.set(0, 0.56, 0.33);
      cooler.add(latch);
      root.add(cooler);

      // Tap-to-Pay Card Reader + hovering gold card!
      const reader = new THREE.Group();
      reader.position.set(0.32, 0, 0.42);
      reader.rotation.y = -0.25;
      const slateMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.45 })
      );
      const terminal = t.makeMesh(t.trackGeo(new THREE.BoxGeometry(0.46, 0.26, 0.58)), slateMat);
      terminal.position.y = 0.16;
      terminal.rotation.x = 0.26;
      reader.add(terminal);

      const led = t.makeMesh(
        t.trackGeo(new THREE.BoxGeometry(0.32, 0.04, 0.04)),
        t.trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x4ade80,
            emissive: 0x22c55e,
            emissiveIntensity: 1.5,
          })
        ),
        false,
        false
      );
      led.position.set(0, 0.34, -0.14);
      reader.add(led);

      const card = t.makeMesh(
        t.trackGeo(new THREE.BoxGeometry(0.42, 0.025, 0.27)),
        t.trackMat(
          new THREE.MeshPhysicalMaterial({
            color: 0xf2b705,
            roughness: 0.22,
            metalness: 0.85,
            clearcoat: 0.8,
          })
        )
      );
      card.position.set(0, 0.62, 0.04);
      reader.add(card);
      root.add(reader);

      // A-Frame Chalkboard Sign
      const aFrame = new THREE.Group();
      aFrame.position.set(0.86, 0, -0.35);
      aFrame.rotation.y = -0.45;
      const frontBoard = t.makeMesh(
        t.trackGeo(new THREE.BoxGeometry(0.64, 0.96, 0.05)),
        t.trackMat(new THREE.MeshStandardMaterial({ map: textures.chalkboardSign, roughness: 0.85 }))
      );
      frontBoard.position.set(0, 0.46, 0.14);
      frontBoard.rotation.x = -0.22;
      aFrame.add(frontBoard);
      const backBoard = t.makeMesh(
        t.trackGeo(new THREE.BoxGeometry(0.64, 0.96, 0.05)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.78 }))
      );
      backBoard.position.set(0, 0.46, -0.14);
      backBoard.rotation.x = 0.22;
      aFrame.add(backBoard);
      root.add(aFrame);

      updateFn = (_dt, elapsed) => {
        card.position.y = 0.56 + Math.sin(elapsed * 2.6) * 0.12;
        card.rotation.z = Math.sin(elapsed * 2.6) * 0.12;
      };
      break;
    }

    // === 12. WHOLESALE PALLET, HONEY CRATES & WAX-SEALED CONTRACT ===
    case 'wholesale_deal':
    default: {
      root.add(buildGroundStage(t, textures, 'stone', 2.1));

      // Stacked wooden shipping crate + 4 honey jars
      const crate1 = buildWoodCrate(t, textures, 1.32, 0.54, 0.95);
      crate1.position.set(-0.28, 0, -0.18);
      crate1.rotation.y = 0.2;
      root.add(crate1);

      [
        [-0.32, -0.18, false],
        [0.24, -0.16, true],
        [-0.28, 0.2, true],
        [0.28, 0.2, false],
      ].forEach(([jx, jz, isHot]) => {
        const j = buildHoneyJar(t, textures, isSoftwareGl, Boolean(isHot), 0.58);
        j.position.set(jx as number, 0.08, jz as number);
        crate1.add(j);
      });

      // Rolled parchment wholesale contract + crimson ribbon + gold wax seal
      const scroll = new THREE.Group();
      scroll.position.set(0.68, 0.14, 0.52);
      scroll.rotation.y = -0.52;

      const parchMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfbf2da, roughness: 0.85, metalness: 0.0 })
      );
      const ribbonMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.05 })
      );
      const sealMat = t.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xeab308,
          roughness: 0.22,
          metalness: 0.85,
          clearcoat: 0.6,
        })
      );

      const roll = t.makeMesh(t.trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.98, 22)), parchMat);
      roll.rotation.z = Math.PI / 2;
      scroll.add(roll);

      const band = t.makeMesh(t.trackGeo(new THREE.CylinderGeometry(0.152, 0.152, 0.12, 22)), ribbonMat);
      band.rotation.z = Math.PI / 2;
      scroll.add(band);

      const seal = t.makeMesh(t.trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 18)), sealMat);
      seal.position.set(0, 0.14, 0.04);
      scroll.add(seal);
      root.add(scroll);

      // Gleaming gold handshake medallion floating subtly above
      const badge = t.makeMesh(
        t.trackGeo(new THREE.TorusGeometry(0.24, 0.045, 12, 28)),
        sealMat
      );
      badge.position.set(0.66, 0.95, 0.44);
      root.add(badge);

      updateFn = (dt, elapsed) => {
        badge.rotation.y += dt * 1.25;
        badge.position.y = 0.92 + Math.sin(elapsed * 2.2) * 0.08;
      };
      break;
    }
  }

  return {
    group: root,
    update: updateFn,
    dispose: t.dispose,
  };
}
