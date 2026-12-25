import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildCardDiorama,
  BuiltDiorama,
  CardSceneId,
  getCardSceneMeta,
} from './dioramas';
import { createProceduralTextures, TextureBundle } from './textures';

export type CameraPreset = 'hero' | 'closeup' | 'overhead';
export type LightingMood = 'morning' | 'golden' | 'squall';

export interface CardDiorama3DProps {
  sceneId: CardSceneId;
  variant?: 'card' | 'showcase';
  cameraPreset?: CameraPreset;
  lightingMood?: LightingMood;
  autoRotate?: boolean;
  className?: string;
}

// Module-level probe cache so we only probe WebGL capabilities once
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
    cachedSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen/i.test(
      rendererStr
    );
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

// Pre-allocated scratch vectors (zero per-frame GC allocations)
const _offsetScratch = new THREE.Vector3();
const _bgColorScratch = new THREE.Color();

interface LightingRig {
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  fog: THREE.Fog;
}

function applyLightingAndAtmosphere(
  scene: THREE.Scene,
  rig: LightingRig,
  sceneId: CardSceneId,
  mood: LightingMood
): void {
  const meta = getCardSceneMeta(sceneId);

  if (mood === 'golden') {
    _bgColorScratch.set('#F2CFA0');
    rig.keyLight.color.set('#FFB85C');
    rig.keyLight.intensity = 2.6;
    rig.keyLight.position.set(5.2, 4.1, 3.4);
    rig.hemiLight.color.set('#FFE4B8');
    rig.hemiLight.groundColor.set('#5C3A24');
    rig.hemiLight.intensity = 0.85;
    rig.rimLight.color.set('#FFDC9E');
    rig.rimLight.intensity = 0.8;
  } else if (mood === 'squall') {
    _bgColorScratch.set('#B7C5D6');
    rig.keyLight.color.set('#DCE8F7');
    rig.keyLight.intensity = 1.65;
    rig.keyLight.position.set(3.5, 6.2, 3.2);
    rig.hemiLight.color.set('#CBD5E1');
    rig.hemiLight.groundColor.set('#475569');
    rig.hemiLight.intensity = 1.05;
    rig.rimLight.color.set('#93C5FD');
    rig.rimLight.intensity = 0.65;
  } else {
    // Crisp morning farmers market studio light matched to card palette
    _bgColorScratch.set(meta.skyColor);
    rig.keyLight.color.set('#FFF5DF');
    rig.keyLight.intensity = 2.25;
    rig.keyLight.position.set(4.4, 6.4, 4.2);
    rig.hemiLight.color.set('#E6F4FF');
    rig.hemiLight.groundColor.set('#9E7F5D');
    rig.hemiLight.intensity = 0.92;
    rig.rimLight.color.set('#FFEAC2');
    rig.rimLight.intensity = 0.58;
  }

  scene.background = _bgColorScratch.clone();
  rig.fog.color.copy(_bgColorScratch);
}

function computeCameraGoal(
  sceneId: CardSceneId,
  preset: CameraPreset,
  variant: 'card' | 'showcase',
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
): void {
  const meta = getCardSceneMeta(sceneId);
  outTarget.set(meta.defaultTarget[0], meta.defaultTarget[1], meta.defaultTarget[2]);

  if (preset === 'overhead') {
    outTarget.set(0, 0.55, 0);
    outPos.set(0.35, variant === 'card' ? 5.15 : 4.85, 2.35);
    return;
  }

  outPos.set(meta.defaultCamPos[0], meta.defaultCamPos[1], meta.defaultCamPos[2]);
  _offsetScratch.subVectors(outPos, outTarget);

  if (preset === 'closeup') {
    _offsetScratch.multiplyScalar(0.66);
    _offsetScratch.y *= 0.88;
  } else if (variant === 'card') {
    // Slight pull-back on compact horizontal card banners so nothing clips vertically
    _offsetScratch.multiplyScalar(1.06);
  }

  outPos.copy(outTarget).add(_offsetScratch);
}

export const CardDiorama3D: React.FC<CardDiorama3DProps> = ({
  sceneId,
  variant = 'card',
  cameraPreset = 'hero',
  lightingMood = 'morning',
  autoRotate = true,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Persistent engine references (single WebGLRenderer across scene swaps)
  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    rig: LightingRig;
    textures: TextureBundle;
    diorama: BuiltDiorama | null;
    isSoftwareGl: boolean;
    goalPos: THREE.Vector3;
    goalTarget: THREE.Vector3;
    isTransitioning: boolean;
  } | null>(null);

  // Keep latest props available for mount initialization
  const initialSceneRef = useRef(sceneId);
  const initialPresetRef = useRef(cameraPreset);
  const initialMoodRef = useRef(lightingMood);
  const initialAutoRotateRef = useRef(autoRotate);
  const prevSceneIdRef = useRef(sceneId);
  const prevPresetRef = useRef(cameraPreset);
  const variantRef = useRef(variant);
  variantRef.current = variant;

  // Mount persistent WebGL renderer, scene, lighting, controls, and animation loop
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
    const fog = new THREE.Fog('#F5E7C8', 8.5, 22);
    scene.fog = fog;

    // Studio IBL environment via RoomEnvironment + PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.68;
    roomEnv.dispose();
    pmrem.dispose();

    // Three-point studio lighting rig
    const keyLight = new THREE.DirectionalLight(0xfff5df, 2.25);
    keyLight.position.set(4.4, 6.4, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 3.4;
    keyLight.shadow.camera.bottom = -3.4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xe6f4ff, 0x9e7f5d, 0.92);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xffeac2, 0.58);
    rimLight.position.set(-4.5, 3.6, -4.0);
    scene.add(rimLight);

    const rig: LightingRig = { keyLight, hemiLight, rimLight, fog };

    // Perspective camera
    const camera = new THREE.PerspectiveCamera(
      variantRef.current === 'showcase' ? 36 : 38,
      width / height,
      0.1,
      48
    );

    const goalPos = new THREE.Vector3();
    const goalTarget = new THREE.Vector3();
    computeCameraGoal(
      initialSceneRef.current,
      initialPresetRef.current,
      variantRef.current,
      goalPos,
      goalTarget
    );
    camera.position.copy(goalPos);

    // Damped OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(goalTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.enableZoom = variantRef.current === 'showcase';
    controls.minDistance = 2.1;
    controls.maxDistance = 7.4;
    controls.minPolarAngle = 0.24;
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.autoRotate = !isSoftwareGl && initialAutoRotateRef.current;
    controls.autoRotateSpeed = variantRef.current === 'showcase' ? 0.9 : 0.72;
    controls.update();

    // Shared procedural texture bundle (100% canvas-generated, zero external URLs)
    const maxAnisotropy = isSoftwareGl
      ? 1
      : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const textures = createProceduralTextures(maxAnisotropy);

    // Build initial diorama
    applyLightingAndAtmosphere(
      scene,
      rig,
      initialSceneRef.current,
      initialMoodRef.current
    );
    const initialDiorama = buildCardDiorama(
      initialSceneRef.current,
      textures,
      isSoftwareGl
    );
    scene.add(initialDiorama.group);

    engineRef.current = {
      renderer,
      scene,
      camera,
      controls,
      rig,
      textures,
      diorama: initialDiorama,
      isSoftwareGl,
      goalPos,
      goalTarget,
      isTransitioning: false,
    };

    // Never fight user orbiting: cancel smooth preset transition as soon as drag begins
    const onControlStart = () => {
      if (engineRef.current) {
        engineRef.current.isTransitioning = false;
      }
    };
    controls.addEventListener('start', onControlStart);

    // ResizeObserver keeps compact cards & full-bleed showcase razor sharp
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 1);
      const h = Math.max(Math.round(entry.contentRect.height), 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    // Animation loop with GPU-paced software WebGL fenceSync fallback
    let disposed = false;
    let contextLost = false;
    let rafId = 0;
    let timerId = 0;
    let activeSync: WebGLSync | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const clearPendingSchedule = () => {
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
        if (gl instanceof WebGL2RenderingContext) {
          gl.deleteSync(activeSync);
        }
        activeSync = null;
      }
    };

    const scheduleAfterSoftwareDraw = (cb: () => void) => {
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
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.SIGNALED) {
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

      if (!document.hidden) {
        elapsed += dt;

        // Smooth camera preset transition (frame-rate independent damping)
        if (eng.isTransitioning) {
          const lambda = isSoftwareGl ? 10 : 6.2;
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            eng.goalPos.x,
            lambda,
            dt
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            eng.goalPos.y,
            lambda,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            eng.goalPos.z,
            lambda,
            dt
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            eng.goalTarget.x,
            lambda,
            dt
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            eng.goalTarget.y,
            lambda,
            dt
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            eng.goalTarget.z,
            lambda,
            dt
          );

          if (
            camera.position.distanceTo(eng.goalPos) < 0.025 &&
            controls.target.distanceTo(eng.goalTarget) < 0.025
          ) {
            camera.position.copy(eng.goalPos);
            controls.target.copy(eng.goalTarget);
            eng.isTransitioning = false;
          }
        }

        eng.diorama?.update(dt, elapsed);
        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        scheduleAfterSoftwareDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Context loss & restore resilience
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      clearPendingSchedule();
    };
    const onContextRestored = () => {
      contextLost = false;
      lastTime = performance.now();
      if (isSoftwareGl) {
        timerId = window.setTimeout(tick, 60);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored,
      false
    );

    if (isSoftwareGl) {
      timerId = window.setTimeout(tick, 16);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      clearPendingSchedule();
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );

      if (engineRef.current?.diorama) {
        scene.remove(engineRef.current.diorama.group);
        engineRef.current.diorama.dispose();
      }
      textures.dispose();
      envRT.dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, []);

  // Swap diorama smoothly when sceneId changes (reusing the same WebGLRenderer!)
  useEffect(() => {
    if (prevSceneIdRef.current === sceneId) return;
    prevSceneIdRef.current = sceneId;

    const eng = engineRef.current;
    if (!eng) return;

    if (eng.diorama) {
      eng.scene.remove(eng.diorama.group);
      eng.diorama.dispose();
    }

    const nextDiorama = buildCardDiorama(sceneId, eng.textures, eng.isSoftwareGl);
    eng.scene.add(nextDiorama.group);
    eng.diorama = nextDiorama;

    applyLightingAndAtmosphere(eng.scene, eng.rig, sceneId, lightingMood);
    computeCameraGoal(sceneId, cameraPreset, variant, eng.goalPos, eng.goalTarget);
    eng.isTransitioning = true;
  }, [sceneId]);

  // Update lighting mood & sky/fog dynamically
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    applyLightingAndAtmosphere(eng.scene, eng.rig, sceneId, lightingMood);
  }, [lightingMood, sceneId]);

  // Update camera preset smoothly
  useEffect(() => {
    if (prevPresetRef.current === cameraPreset) return;
    prevPresetRef.current = cameraPreset;

    const eng = engineRef.current;
    if (!eng) return;
    computeCameraGoal(sceneId, cameraPreset, variant, eng.goalPos, eng.goalTarget);
    eng.isTransitioning = true;
  }, [cameraPreset, sceneId, variant]);

  // Update autoRotate flag without rebuilding the scene
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.controls.autoRotate = !eng.isSoftwareGl && autoRotate;
  }, [autoRotate]);

  const meta = getCardSceneMeta(sceneId);

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{ backgroundColor: meta.skyColor }}
    >
      {/* Isolated empty mount container for WebGL canvas */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Graceful fallback if WebGL is unavailable */}
      {webglFailed && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center"
          style={{ backgroundColor: meta.skyColor }}
        >
          <span className="font-display font-bold text-base text-[#241710]">
            {meta.title}
          </span>
          <span className="text-xs text-[#5C4430] mt-1">{meta.subtitle}</span>
        </div>
      )}
    </div>
  );
};
