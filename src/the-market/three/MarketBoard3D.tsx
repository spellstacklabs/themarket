import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BOARD_IMAGE_URL, BOARD_SPACES } from '../data/boardSpaces';
import { BoardSpace, FloatingFeedback, MarketCondition, Player } from '../types/game';
import {
  BOARD_SURFACE_Y,
  BOARD_WORLD_D,
  BOARD_WORLD_W,
  build3DDicePair,
  build3DToken,
  buildMarketEnvironment,
  createBoardCenterFallbackTexture,
  createMeadowTexture,
  createTileTopTexture,
  getDieTopRotation,
  getSpaceAnchorWorld,
  getSpacePalette,
  getTileOrientation,
  getTileWorldRect,
  TILE_HEIGHT,
} from './boardBuilders';
import { createProceduralTextures } from './textures';

export type BoardCameraPreset = 'board' | 'follow' | 'top';

export interface MarketBoard3DProps {
  players: Player[];
  currentPlayerIndex: number;
  dice: [number, number];
  isRolling: boolean;
  canRoll: boolean;
  condition?: MarketCondition;
  cameraPreset: BoardCameraPreset;
  ambientOrbit?: boolean;
  paused?: boolean;
  boardImageUrl?: string;
  highlightedSpaceId?: number | null;
  focusPlayerSeq?: { playerId: string; nonce: number } | null;
  feedbacks?: FloatingFeedback[];
  onRollDice?: () => void;
  onSelectSpace?: (space: BoardSpace) => void;
  className?: string;
}

// Module-level cached software WebGL detection
let cachedSoftwareGl: boolean | null = null;
function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen/i.test(rendererStr);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

// Pre-allocated scratch math objects (zero GC per frame)
const _pointer = new THREE.Vector2();
const _v3 = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _posGoal = new THREE.Vector3();
const _skyColor = new THREE.Color();

interface TokenEntry {
  key: string; // `${token}-${color}-${boothLevel}`
  playerId: string;
  group: THREE.Group;
  dispose: () => void;
  currentPos: THREE.Vector3;
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  hopProgress: number; // 0..1 (1 = settled)
  lastSpaceId: number;
}

export const MarketBoard3D: React.FC<MarketBoard3DProps> = ({
  players,
  currentPlayerIndex,
  dice,
  isRolling,
  canRoll,
  condition,
  cameraPreset,
  ambientOrbit = false,
  paused = false,
  boardImageUrl = BOARD_IMAGE_URL,
  highlightedSpaceId = null,
  focusPlayerSeq = null,
  feedbacks = [],
  onRollDice,
  onSelectSpace,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{
    space: BoardSpace | null;
    isDice: boolean;
    x: number;
    y: number;
  } | null>(null);
  const [projectedFeedbacks, setProjectedFeedbacks] = useState<
    Array<{ id: string; text: string; kind: 'gain' | 'loss' | 'info'; x: number; y: number }>
  >([]);

  // Live prop refs so the persistent animation loop reads fresh state without remounting
  const playersRef = useRef(players);
  playersRef.current = players;
  const currentIdxRef = useRef(currentPlayerIndex);
  currentIdxRef.current = currentPlayerIndex;
  const diceRef = useRef(dice);
  diceRef.current = dice;
  const isRollingRef = useRef(isRolling);
  isRollingRef.current = isRolling;
  const canRollRef = useRef(canRoll);
  canRollRef.current = canRoll;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const presetRef = useRef(cameraPreset);
  presetRef.current = cameraPreset;
  const ambientRef = useRef(ambientOrbit);
  ambientRef.current = ambientOrbit;
  const highlightRef = useRef(highlightedSpaceId);
  highlightRef.current = highlightedSpaceId;
  const feedbacksRef = useRef(feedbacks);
  feedbacksRef.current = feedbacks;
  const onRollDiceRef = useRef(onRollDice);
  onRollDiceRef.current = onRollDice;
  const onSelectSpaceRef = useRef(onSelectSpace);
  onSelectSpaceRef.current = onSelectSpace;

  const engineRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    fog: THREE.Fog;
    goalPos: THREE.Vector3;
    goalTarget: THREE.Vector3;
    isTransitioning: boolean;
    needsSingleDraw: boolean;
    syncTokens: () => void;
    requestFocusPlayer: (playerId: string) => void;
    applyWeather: (weather?: MarketCondition['weather']) => void;
  } | null>(null);

  // Mount persistent WebGL world once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyHex = '#DCEBF2';
    scene.background = new THREE.Color(skyHex);
    const fog = new THREE.Fog(skyHex, 26, 62);
    scene.fog = fog;

    // Crisp IBL via RoomEnvironment + PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.65;
    roomEnv.dispose();
    pmrem.dispose();

    // Sunlit outdoor market lighting rig
    const keyLight = new THREE.DirectionalLight(0xfff4d8, 2.3);
    keyLight.position.set(11, 18, 12);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 48;
    keyLight.shadow.camera.left = -15;
    keyLight.shadow.camera.right = 15;
    keyLight.shadow.camera.top = 15;
    keyLight.shadow.camera.bottom = -15;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.03;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xdff2ff, 0x7da05c, 0.95);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xffe7b8, 0.55);
    rimLight.position.set(-12, 9, -11);
    scene.add(rimLight);

    // Camera framed generously so the full 3D board takes up most of the viewport!
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 120);
    camera.position.set(0, 14.2, 15.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.25, 0.35);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 7;
    controls.maxDistance = 30;
    controls.minPolarAngle = 0.16;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.autoRotate = !isSoftwareGl && ambientRef.current;
    controls.autoRotateSpeed = 0.45;
    controls.update();

    const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const textures = createProceduralTextures(maxAniso);

    // Extended lush sunlit meadow lawn fading smoothly to horizon fog
    const meadowTex = createMeadowTexture(maxAniso);
    const lawnGeo = new THREE.PlaneGeometry(110, 110);
    const lawnMat = new THREE.MeshStandardMaterial({
      map: meadowTex,
      roughness: 0.92,
      metalness: 0.0,
    });
    const lawn = new THREE.Mesh(lawnGeo, lawnMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = -0.5;
    lawn.receiveShadow = true;
    scene.add(lawn);

    // Center official board artwork plane (procedural fallback first, then real PNG loaded!)
    const fallbackTex = createBoardCenterFallbackTexture(maxAniso);
    const centerGeo = new THREE.PlaneGeometry(BOARD_WORLD_W, BOARD_WORLD_D);
    const centerMat = new THREE.MeshStandardMaterial({
      map: fallbackTex,
      roughness: 0.72,
      metalness: 0.03,
    });
    const centerMesh = new THREE.Mesh(centerGeo, centerMat);
    centerMesh.rotation.x = -Math.PI / 2;
    centerMesh.position.y = BOARD_SURFACE_Y;
    centerMesh.receiveShadow = true;
    scene.add(centerMesh);

    let loadedBoardTex: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      boardImageUrl,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
        loadedBoardTex = tex;
        centerMat.map = tex;
        centerMat.needsUpdate = true;
        if (engineRef.current) engineRef.current.needsSingleDraw = true;
      },
      undefined,
      () => {
        // Keep warm procedural fallback texture silently
      }
    );

    // Surrounding park environment, corner landmarks, trees, lights & bees
    const env = buildMarketEnvironment(textures);
    scene.add(env.group);

    // All 39 raised collectible outward-facing 3D board cards!
    const tileMeshes: THREE.Mesh[] = [];
    const tileEntries: Array<{
      space: BoardSpace;
      group: THREE.Group;
      topMat: THREE.MeshPhysicalMaterial;
      baseY: number;
      targetY: number;
      geo: THREE.BoxGeometry;
      bezelGeo: THREE.BoxGeometry;
      bezelMat: THREE.MeshStandardMaterial;
      sideMat: THREE.MeshStandardMaterial;
      topTex: THREE.CanvasTexture;
    }> = [];

    for (const space of BOARD_SPACES) {
      const rect = getTileWorldRect(space);
      const orient = getTileOrientation(space, rect);
      const pal = getSpacePalette(space.type);
      const topTex = createTileTopTexture(space, maxAniso);
      const sideMat = new THREE.MeshStandardMaterial({
        color: pal.side,
        roughness: 0.48,
        metalness: 0.08,
      });
      const topMat = new THREE.MeshPhysicalMaterial({
        map: topTex,
        roughness: 0.24,
        metalness: 0.05,
        clearcoat: 0.82,
        clearcoatRoughness: 0.14,
        emissive: 0x000000,
        emissiveIntensity: 0,
      });
      const geo = new THREE.BoxGeometry(orient.localW, TILE_HEIGHT, orient.localD);
      const mats = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
      const mesh = new THREE.Mesh(geo, mats);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { spaceId: space.id };

      // Gleaming metallic trim bezel lip right beneath the glossy card surface
      const bezelGeo = new THREE.BoxGeometry(orient.localW + 0.03, 0.055, orient.localD + 0.03);
      const bezelMat = new THREE.MeshStandardMaterial({
        color: pal.bezel,
        roughness: 0.26,
        metalness: 0.86,
      });
      const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
      bezelMesh.position.y = TILE_HEIGHT * 0.5 - 0.038;
      bezelMesh.castShadow = false;
      bezelMesh.receiveShadow = true;

      const group = new THREE.Group();
      group.position.set(rect.x, TILE_HEIGHT * 0.5, rect.z);
      group.rotation.y = orient.rotY;
      group.add(bezelMesh, mesh);
      scene.add(group);

      tileMeshes.push(mesh);
      tileEntries.push({
        space,
        group,
        topMat,
        baseY: TILE_HEIGHT * 0.5,
        targetY: TILE_HEIGHT * 0.5,
        geo,
        bezelGeo,
        bezelMat,
        sideMat,
        topTex,
      });
    }

    // Interactive 3D Dice sitting right on the board plaza!
    const diceRig = build3DDicePair(maxAniso);
    diceRig.die1.userData = { isDice: true };
    diceRig.die2.userData = { isDice: true };
    scene.add(diceRig.group);
    let diceRollTime = 0;

    // Active player golden halo ring
    const haloGeo = new THREE.RingGeometry(0.42, 0.58, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const activeHalo = new THREE.Mesh(haloGeo, haloMat);
    activeHalo.rotation.x = -Math.PI / 2;
    activeHalo.position.y = TILE_HEIGHT + 0.025;
    scene.add(activeHalo);

    // Dynamic 3D Player Tokens Map
    const tokenMap = new Map<string, TokenEntry>();
    const tokenOffsets = [
      [-0.24, -0.18],
      [0.24, -0.18],
      [-0.24, 0.2],
      [0.24, 0.2],
    ];

    const syncTokens = () => {
      const list = playersRef.current;
      const aliveIds = new Set(list.map((p) => p.id));
      for (const [id, entry] of tokenMap.entries()) {
        if (!aliveIds.has(id)) {
          scene.remove(entry.group);
          entry.dispose();
          tokenMap.delete(id);
        }
      }

      // Group occupants per tile so tokens never clip into each other
      const spaceBuckets = new Map<number, string[]>();
      list.forEach((p) => {
        const arr = spaceBuckets.get(p.position) || [];
        arr.push(p.id);
        spaceBuckets.set(p.position, arr);
      });

      list.forEach((p, idx) => {
        const key = `${p.token}-${p.color}-${p.boothLevel}`;
        const bucket = spaceBuckets.get(p.position) || [p.id];
        const bIdx = bucket.indexOf(p.id);
        const [ox, oz] = bucket.length > 1 ? tokenOffsets[bIdx % 4] : [0, 0];
        const anchor = getSpaceAnchorWorld(p.position);
        const dest = new THREE.Vector3(anchor.x + ox, anchor.y, anchor.z + oz);

        let entry = tokenMap.get(p.id);
        if (!entry || entry.key !== key) {
          const prevPos = entry ? entry.currentPos.clone() : dest.clone();
          const prevSpace = entry ? entry.lastSpaceId : p.position;
          if (entry) {
            scene.remove(entry.group);
            entry.dispose();
          }
          const built = build3DToken(p.token, p.color, p.boothLevel, textures);
          built.group.position.copy(prevPos);
          scene.add(built.group);
          entry = {
            key,
            playerId: p.id,
            group: built.group,
            dispose: built.dispose,
            currentPos: prevPos,
            fromPos: prevPos.clone(),
            toPos: dest.clone(),
            hopProgress: prevSpace === p.position ? 1 : 0,
            lastSpaceId: p.position,
          };
          tokenMap.set(p.id, entry);
        } else if (entry.lastSpaceId !== p.position) {
          entry.fromPos.copy(entry.currentPos);
          entry.toPos.copy(dest);
          entry.hopProgress = 0;
          entry.lastSpaceId = p.position;
        } else {
          // Adjust slot offset softly if another player stepped onto the same tile
          entry.toPos.copy(dest);
          if (entry.hopProgress >= 1) {
            entry.currentPos.lerp(dest, 0.35);
          }
        }
        entry.group.userData = { playerIndex: idx };
      });
    };

    syncTokens();

    const applyWeather = (weather?: MarketCondition['weather']) => {
      if (weather === 'drizzle') {
        _skyColor.set('#BAC9D6');
        keyLight.color.set('#E2ECF7');
        keyLight.intensity = 1.65;
        hemiLight.intensity = 1.05;
      } else if (weather === 'festival' || weather === 'heatwave') {
        _skyColor.set('#F5E6C8');
        keyLight.color.set('#FFD089');
        keyLight.intensity = 2.45;
        hemiLight.intensity = 0.92;
      } else {
        _skyColor.set('#DCEBF2');
        keyLight.color.set('#FFF4D8');
        keyLight.intensity = 2.3;
        hemiLight.intensity = 0.95;
      }
      scene.background = _skyColor.clone();
      fog.color.copy(_skyColor);
    };

    const goalPos = new THREE.Vector3(0, 14.2, 15.6);
    const goalTarget = new THREE.Vector3(0, 0.25, 0.35);

    const requestFocusPlayer = (playerId: string) => {
      const entry = tokenMap.get(playerId);
      if (!entry || !engineRef.current) return;
      _targetGoal.copy(entry.toPos);
      _posGoal.set(entry.toPos.x * 0.72, 6.2, entry.toPos.z + 6.4);
      engineRef.current.goalTarget.copy(_targetGoal);
      engineRef.current.goalPos.copy(_posGoal);
      engineRef.current.isTransitioning = true;
    };

    engineRef.current = {
      scene,
      camera,
      controls,
      renderer,
      keyLight,
      hemiLight,
      fog,
      goalPos,
      goalTarget,
      isTransitioning: false,
      needsSingleDraw: true,
      syncTokens,
      requestFocusPlayer,
      applyWeather,
    };

    // Never fight the user when they drag the camera
    const onControlStart = () => {
      if (engineRef.current) {
        engineRef.current.isTransitioning = false;
      }
    };
    controls.addEventListener('start', onControlStart);

    // Raycasting for tile hover lift, tile click inspection, and clickable 3D dice!
    const raycaster = new THREE.Raycaster();
    let hoveredSpaceId: number | null = null;
    let hoveredDice = false;
    let lastRayMs = 0;
    let downX = 0;
    let downY = 0;

    const getPickables = () => [...tileMeshes, diceRig.die1, diceRig.die2];

    const updatePointerCoords = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((ev.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      _pointer.y = -((ev.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (pausedRef.current) return;
      const now = performance.now();
      if (now - lastRayMs < 40) return;
      lastRayMs = now;

      updatePointerCoords(ev);
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(getPickables(), false);
      if (hits.length > 0) {
        const hit = hits[0].object;
        if (hit.userData.isDice) {
          hoveredDice = true;
          hoveredSpaceId = null;
          renderer.domElement.style.cursor = canRollRef.current ? 'pointer' : 'grab';
          setHoverInfo({
            space: null,
            isDice: true,
            x: ev.clientX,
            y: ev.clientY,
          });
          return;
        }
        const spId = hit.userData.spaceId as number | undefined;
        if (typeof spId === 'number') {
          hoveredDice = false;
          hoveredSpaceId = spId;
          renderer.domElement.style.cursor = 'pointer';
          const sp = BOARD_SPACES[spId];
          setHoverInfo({
            space: sp,
            isDice: false,
            x: ev.clientX,
            y: ev.clientY,
          });
          return;
        }
      }
      hoveredDice = false;
      hoveredSpaceId = null;
      renderer.domElement.style.cursor = 'grab';
      setHoverInfo(null);
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (pausedRef.current) return;
      // Ignore camera orbit drags
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      updatePointerCoords(ev);
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(getPickables(), false);
      if (hits.length === 0) return;
      const hit = hits[0].object;
      if (hit.userData.isDice) {
        if (canRollRef.current && onRollDiceRef.current) {
          onRollDiceRef.current();
        }
        return;
      }
      const spId = hit.userData.spaceId as number | undefined;
      if (typeof spId === 'number' && onSelectSpaceRef.current) {
        onSelectSpaceRef.current(BOARD_SPACES[spId]);
      }
    };

    const onPointerLeave = () => {
      hoveredSpaceId = null;
      hoveredDice = false;
      setHoverInfo(null);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // ResizeObserver for crisp full-viewport scaling
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 1);
      const h = Math.max(Math.round(entry.contentRect.height), 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (engineRef.current) engineRef.current.needsSingleDraw = true;
    });
    resizeObserver.observe(container);

    // Render loop with software WebGL fenceSync pacing & pause-behind-modal
    let disposed = false;
    let contextLost = false;
    let rafId = 0;
    let timerId = 0;
    let activeSync: WebGLSync | null = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastProjectedUpdate = 0;

    const clearSchedules = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = 0;
      }
      if (activeSync) {
        const gl = renderer.getContext();
        if (gl instanceof WebGL2RenderingContext) gl.deleteSync(activeSync);
        activeSync = null;
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext();
      if (!(gl instanceof WebGL2RenderingContext)) {
        timerId = window.setTimeout(cb, 100);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        timerId = window.setTimeout(cb, 100);
        return;
      }
      activeSync = sync;
      gl.flush();
      const poll = () => {
        if (disposed || contextLost) return;
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.SIGNALED) {
          gl.deleteSync(sync);
          if (activeSync === sync) activeSync = null;
          timerId = window.setTimeout(cb, 80);
        } else {
          timerId = window.setTimeout(poll, 35);
        }
      };
      timerId = window.setTimeout(poll, 35);
    };

    const tick = () => {
      if (disposed || contextLost) return;
      const eng = engineRef.current;
      if (!eng) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const shouldDraw = !document.hidden && (!pausedRef.current || eng.needsSingleDraw);
      if (shouldDraw) {
        eng.needsSingleDraw = false;
        elapsed += dt;

        // 1. Animate park props (spinning trophy, coffee steam, buzzing bees)
        env.update(dt, elapsed);

        // 2. Smooth 3D tile hover lift & destination glow
        const activePlayer = playersRef.current[currentIdxRef.current];
        const destId = highlightRef.current;
        for (const te of tileEntries) {
          const isHov = hoveredSpaceId === te.space.id;
          const isDest = destId === te.space.id;
          const isActiveStanding = activePlayer && activePlayer.position === te.space.id;
          te.targetY = te.baseY + (isHov ? 0.16 : isDest ? 0.1 : isActiveStanding ? 0.05 : 0);
          te.group.position.y = THREE.MathUtils.damp(te.group.position.y, te.targetY, 12, dt);

          if (isDest) {
            te.topMat.emissive.setHex(0xf59e0b);
            te.topMat.emissiveIntensity = 0.24 + Math.sin(elapsed * 5) * 0.12;
          } else if (isHov) {
            te.topMat.emissive.setHex(0xffffff);
            te.topMat.emissiveIntensity = 0.14;
          } else {
            te.topMat.emissiveIntensity = 0;
          }
        }

        // 3. Smooth parabolic hop animation for moving player tokens
        tokenMap.forEach((entry) => {
          if (entry.hopProgress < 1) {
            entry.hopProgress = Math.min(1, entry.hopProgress + dt * 3.8);
            const t = entry.hopProgress;
            const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            entry.currentPos.lerpVectors(entry.fromPos, entry.toPos, ease);
            entry.currentPos.y = TILE_HEIGHT + Math.sin(t * Math.PI) * 0.92;
          } else {
            entry.currentPos.y = TILE_HEIGHT;
          }
          entry.group.position.copy(entry.currentPos);
        });

        // 4. Orbiting golden halo ring beneath active player
        if (activePlayer) {
          const aEntry = tokenMap.get(activePlayer.id);
          if (aEntry) {
            activeHalo.visible = true;
            activeHalo.position.x = aEntry.currentPos.x;
            activeHalo.position.z = aEntry.currentPos.z;
            activeHalo.scale.setScalar(1 + Math.sin(elapsed * 4.5) * 0.09);
          }
        } else {
          activeHalo.visible = false;
        }

        // 5. Interactive 3D Dice tumble physics & crisp value landing!
        if (isRollingRef.current) {
          diceRollTime += dt;
          const bounce1 = Math.abs(Math.sin(diceRollTime * 11)) * 1.45;
          const bounce2 = Math.abs(Math.sin(diceRollTime * 11 + 0.9)) * 1.25;
          diceRig.die1.position.y = 0.62 + bounce1;
          diceRig.die2.position.y = 0.62 + bounce2;
          diceRig.die1.rotation.x += dt * 13;
          diceRig.die1.rotation.z += dt * 9;
          diceRig.die2.rotation.x += dt * 11;
          diceRig.die2.rotation.y += dt * 14;
        } else {
          diceRollTime = 0;
          const [d1, d2] = diceRef.current;
          const r1 = getDieTopRotation(d1);
          const r2 = getDieTopRotation(d2);
          const hoverBoost = hoveredDice && canRollRef.current ? 0.24 : 0;
          diceRig.die1.position.y = THREE.MathUtils.damp(
            diceRig.die1.position.y,
            0.62 + hoverBoost + (canRollRef.current ? Math.sin(elapsed * 3.5) * 0.06 : 0),
            10,
            dt
          );
          diceRig.die2.position.y = THREE.MathUtils.damp(
            diceRig.die2.position.y,
            0.62 + hoverBoost + (canRollRef.current ? Math.cos(elapsed * 3.5) * 0.06 : 0),
            10,
            dt
          );
          diceRig.die1.rotation.x = THREE.MathUtils.damp(diceRig.die1.rotation.x, r1.x, 10, dt);
          diceRig.die1.rotation.z = THREE.MathUtils.damp(diceRig.die1.rotation.z, r1.z, 10, dt);
          diceRig.die1.rotation.y = THREE.MathUtils.damp(diceRig.die1.rotation.y, 0.14, 10, dt);
          diceRig.die2.rotation.x = THREE.MathUtils.damp(diceRig.die2.rotation.x, r2.x, 10, dt);
          diceRig.die2.rotation.z = THREE.MathUtils.damp(diceRig.die2.rotation.z, r2.z, 10, dt);
          diceRig.die2.rotation.y = THREE.MathUtils.damp(diceRig.die2.rotation.y, -0.18, 10, dt);
        }

        // 6. Camera follow mode (gently tracks current player if enabled)
        if (!eng.isTransitioning && !ambientRef.current && presetRef.current === 'follow' && activePlayer) {
          const aEntry = tokenMap.get(activePlayer.id);
          if (aEntry) {
            _targetGoal.copy(aEntry.currentPos);
            _posGoal.set(aEntry.currentPos.x * 0.65, 6.8, aEntry.currentPos.z + 6.9);
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _posGoal.x, 3.2, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _posGoal.y, 3.2, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _posGoal.z, 3.2, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 4.0, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 4.0, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 4.0, dt);
          }
        }

        // 7. Smooth one-shot preset/focus transition
        if (eng.isTransitioning) {
          const lam = isSoftwareGl ? 10 : 5.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, eng.goalPos.x, lam, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, eng.goalPos.y, lam, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, eng.goalPos.z, lam, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, eng.goalTarget.x, lam, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, eng.goalTarget.y, lam, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, eng.goalTarget.z, lam, dt);
          if (
            camera.position.distanceTo(eng.goalPos) < 0.08 &&
            controls.target.distanceTo(eng.goalTarget) < 0.08
          ) {
            camera.position.copy(eng.goalPos);
            controls.target.copy(eng.goalTarget);
            eng.isTransitioning = false;
          }
        }

        controls.autoRotate = !isSoftwareGl && ambientRef.current;
        controls.update();
        renderer.render(scene, camera);

        // 8. Project floating 3D cash popups into screen space (throttled ~15Hz)
        const fbList = feedbacksRef.current;
        if (fbList.length > 0 && now - lastProjectedUpdate > 65) {
          lastProjectedUpdate = now;
          const cw = container.clientWidth;
          const ch = container.clientHeight;
          const nextProj = fbList.map((f) => {
            const anchor = getSpaceAnchorWorld(f.spaceId);
            _v3.set(anchor.x, anchor.y + 1.35, anchor.z);
            _v3.project(camera);
            return {
              id: f.id,
              text: f.text,
              kind: f.kind,
              x: (_v3.x * 0.5 + 0.5) * cw,
              y: (-_v3.y * 0.5 + 0.5) * ch,
            };
          });
          setProjectedFeedbacks(nextProj);
        } else if (fbList.length === 0 && lastProjectedUpdate !== 0) {
          lastProjectedUpdate = 0;
          setProjectedFeedbacks([]);
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      clearSchedules();
    };
    const onContextRestored = () => {
      contextLost = false;
      lastTime = performance.now();
      if (isSoftwareGl) timerId = window.setTimeout(tick, 60);
      else rafId = requestAnimationFrame(tick);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    if (isSoftwareGl) timerId = window.setTimeout(tick, 16);
    else rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      clearSchedules();
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      tileEntries.forEach((te) => {
        te.geo.dispose();
        te.bezelGeo.dispose();
        te.bezelMat.dispose();
        te.sideMat.dispose();
        te.topMat.dispose();
        te.topTex.dispose();
      });
      tokenMap.forEach((entry) => entry.dispose());
      diceRig.dispose();
      env.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      lawnGeo.dispose();
      lawnMat.dispose();
      meadowTex.dispose();
      centerGeo.dispose();
      centerMat.dispose();
      fallbackTex.dispose();
      loadedBoardTex?.dispose();
      textures.dispose();
      envRT.dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, [boardImageUrl]);

  // Sync player token positions & booth level crowns whenever players change
  useEffect(() => {
    engineRef.current?.syncTokens();
    if (engineRef.current) engineRef.current.needsSingleDraw = true;
  }, [players]);

  // Update lighting atmosphere on weather shift
  useEffect(() => {
    engineRef.current?.applyWeather(condition?.weather);
    if (engineRef.current) engineRef.current.needsSingleDraw = true;
  }, [condition?.weather]);

  // Smooth camera preset shifts
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (cameraPreset === 'top') {
      eng.goalTarget.set(0, 0.2, 0);
      eng.goalPos.set(0, 21.5, 2.2);
      eng.isTransitioning = true;
    } else if (cameraPreset === 'board') {
      eng.goalTarget.set(0, 0.25, 0.35);
      eng.goalPos.set(0, 14.2, 15.6);
      eng.isTransitioning = true;
    } else if (cameraPreset === 'follow') {
      const p = playersRef.current[currentIdxRef.current];
      if (p) eng.requestFocusPlayer(p.id);
    }
  }, [cameraPreset]);

  // Focus camera on clicked player chip
  useEffect(() => {
    if (!focusPlayerSeq) return;
    engineRef.current?.requestFocusPlayer(focusPlayerSeq.playerId);
  }, [focusPlayerSeq]);

  return (
    <div className={`relative w-full h-full overflow-hidden select-none ${className}`}>
      <div ref={mountRef} className="w-full h-full" />

      {/* Projected 3D cash gain/loss popups */}
      {projectedFeedbacks.map((fb) => (
        <div
          key={fb.id}
          className={`pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded-lg font-mono-num text-sm font-extrabold shadow-lg ${
            fb.kind === 'gain'
              ? 'bg-[#1E6B42] text-white'
              : fb.kind === 'loss'
              ? 'bg-[#C73A2B] text-white'
              : 'bg-[#241710] text-[#FDE68A]'
          }`}
          style={{ left: fb.x, top: fb.y }}
        >
          {fb.text}
        </div>
      ))}

      {/* Lightweight solid-rgba raycast hover tooltip (NO backdrop-filter over WebGL!) */}
      {hoverInfo && !paused && (
        <div
          className="pointer-events-none fixed z-20 max-w-[210px] rounded-xl px-3 py-2 border border-[#6E4D31] text-[#FFFBF2] shadow-xl"
          style={{
            left: Math.min(hoverInfo.x + 16, window.innerWidth - 228),
            top: Math.max(58, hoverInfo.y - 16),
            backgroundColor: 'rgba(36, 23, 16, 0.94)',
          }}
        >
          {hoverInfo.isDice ? (
            <>
              <div className="font-display font-bold text-xs text-[#FDE68A]">
                {canRoll ? 'Click to Roll 3D Dice!' : 'Game Dice'}
              </div>
              <div className="text-[11px] text-[#E6D4B8] mt-0.5">
                {canRoll
                  ? 'Roll right on the board or press Space.'
                  : `Showing ${dice[0]} + ${dice[1]} = ${dice[0] + dice[1]}`}
              </div>
            </>
          ) : hoverInfo.space ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-xs text-[#FDE68A]">
                  {hoverInfo.space.label}
                </span>
                {hoverInfo.space.subLabel && (
                  <span className="text-[10px] font-bold text-[#86EFAC]">
                    {hoverInfo.space.subLabel}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#E6D4B8] mt-0.5 leading-snug">
                {hoverInfo.space.description}
              </div>
            </>
          ) : null}
        </div>
      )}

      {webglFailed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#DCEBF2] p-6 text-center">
          <h2 className="font-display text-2xl font-bold text-[#241710]">
            The Market — by Jessica Farms
          </h2>
          <p className="text-sm text-[#5C4430] mt-2">
            3D WebGL is unavailable in this browser. Please enable hardware acceleration or try a
            modern browser to play on the 3D board.
          </p>
        </div>
      )}
    </div>
  );
};
