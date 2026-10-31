import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import './MVR3DVSplitIntro.css';

/**
 * MVR 3D FULL-SCREEN ACCESS INTRO ANIMATION
 * Cinematic Full-Screen MVR 3D Experience → V-Split Portal → Full Website Access
 *
 * Sequence:
 * Phase 1 (0.0s – 1.4s): Full-Screen MVR Lock-In — 3D M, V, R surge from deep space & lock in at full screen scale
 * Phase 2 (1.4s – 2.2s): Laser Fracture — Intense cyan-gold laser traces the central V seam (X=0)
 * Phase 3 (2.2s – 3.6s): Full-Screen V-Split — Blast gates carrying M and R part across the entire screen
 * Phase 4 (3.6s – 4.2s): Full Website Access — Aperture expands, unmasking the interactive MVR homepage
 */

const ENABLE_VSPLIT_INTRO = false;
const TOTAL_DURATION = 4.6; // seconds (Stage 1: 0-1.6s, Stage 2: 1.6-2.4s, Stage 3: 2.4-3.8s, Stage 4: 3.8-4.6s)

// Easing: Mechanical blast-gate curve matching cubic-bezier(0.85, 0, 0.15, 1)
function cubicBezierMech(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? Math.pow(clamped * 2, 4) / 2
    : 1 - Math.pow(-2 * clamped + 2, 4) / 2;
}

function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Check WebGL availability safely
function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export const MVR3DVSplitIntro = ({ onIntroComplete }) => {
  const [isVisible] = useState(() => {
    if (!ENABLE_VSPLIT_INTRO) return false;
    if (typeof window === 'undefined') return false;

    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === 'false') return false;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }

    return true;
  });

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasWebGL] = useState(() => isWebGLAvailable());

  // Lock body scroll during intro animation to ensure 100% full-screen fill without layout shifts
  useEffect(() => {
    if (!isVisible || isCompleted) return;
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
    };
  }, [isVisible, isCompleted]);

  // Scene references
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(0);
  const currentTimeRef = useRef(0.0);
  const isPlayingRef = useRef(true);

  // Brand Overlay reference
  const brandOverlayRef = useRef(null);

  // Mesh & Group references for live timeline control
  const leftGroupRef = useRef(null);
  const rightGroupRef = useRef(null);
  const laserMeshRef = useRef(null);
  const laserCoreRef = useRef(null);
  const laserLightRef = useRef(null);
  const particlesRef = useRef(null);
  const revealApertureRef = useRef(null);
  const progressBarRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);

  // Calculate dynamic camera distance so 3D MVR fills ~90-94% of the viewport edge-to-edge
  const computeTargetCameraZ = useCallback((aspect) => {
    // 3D MVR total bounding width is ~7.6 units. Fill ~90% of screen width edge-to-edge.
    const halfFovRad = (44 * Math.PI) / 360;
    const tanFov = Math.tan(halfFovRad);
    const visibleWidthPerUnitZ = 2 * tanFov * aspect;
    const targetWidth = 7.6 / 0.90;
    const calculatedZ = targetWidth / visibleWidthPerUnitZ;
    return Math.max(4.6, Math.min(22.0, calculatedZ));
  }, []);

  // Complete and unblock page with smooth 600ms fade transition
  const completeIntro = useCallback(() => {
    if (isFadingOut || isCompleted) return;
    setIsFadingOut(true);
    isPlayingRef.current = false;

    setTimeout(() => {
      setIsCompleted(true);
      if (onIntroComplete) {
        onIntroComplete();
      }
    }, 600);
  }, [isFadingOut, isCompleted, onIntroComplete]);

  // Synchronous Timeline Application: directly sets all 3D mesh transforms for given time `t`
  const applyTimelineState = useCallback((t) => {
    currentTimeRef.current = t;
    const clampedTime = Math.max(0, Math.min(TOTAL_DURATION, t));

    const leftGroup = leftGroupRef.current;
    const rightGroup = rightGroupRef.current;
    const laserMesh = laserMeshRef.current;
    const laserCore = laserCoreRef.current;
    const laserLight = laserLightRef.current;
    const apertureEl = revealApertureRef.current;
    const brandEl = brandOverlayRef.current;
    const camera = cameraRef.current;

    let aperture = 0;
    let laserOpacity = 0;

    // Aspect ratio check for dynamic full-screen sizing
    const aspect = (typeof window !== 'undefined' && window.innerHeight > 0)
      ? window.innerWidth / window.innerHeight
      : 1.77;
    const targetCameraZ = computeTargetCameraZ(aspect);

    // =========================================================================
    // STAGE 1: Logo Assembly (0.0s – 1.6s)
    // Dark background, floating ambient particles, M, V, R surge from 3D space and assemble
    // =========================================================================
    if (clampedTime <= 1.6) {
      const p = clampedTime / 1.6;
      const ease = smoothstep(0, 1, p);

      // Camera dolly-in from wide view into full-screen prominence
      if (camera) {
        camera.position.z = lerp(targetCameraZ + 4.2, targetCameraZ, ease);
      }

      if (leftGroup) {
        leftGroup.position.z = lerp(-14.0, 0.0, ease);
        leftGroup.position.x = lerp(-3.2, 0.0, ease);
        leftGroup.rotation.y = lerp(-0.40, 0.0, ease);
        leftGroup.visible = true;
      }

      if (rightGroup) {
        rightGroup.position.z = lerp(-14.0, 0.0, ease);
        rightGroup.position.x = lerp(3.2, 0.0, ease);
        rightGroup.rotation.y = lerp(0.40, 0.0, ease);
        rightGroup.visible = true;
      }

      if (laserMesh) laserMesh.visible = false;
      if (laserCore) laserCore.visible = false;
      if (laserLight) laserLight.intensity = 0;
      aperture = 0;

      if (brandEl) {
        const brandAlpha = smoothstep(0.2, 0.95, p);
        brandEl.style.opacity = brandAlpha.toFixed(3);
        brandEl.style.transform = `translate(-50%, 0) scale(${lerp(0.85, 1.0, ease).toFixed(3)})`;
      }

      if (leftDoorRef.current) leftDoorRef.current.style.transform = 'translateX(0%)';
      if (rightDoorRef.current) rightDoorRef.current.style.transform = 'translateX(0%)';
    }
    // =========================================================================
    // STAGE 2: Laser Fracture (1.6s – 2.4s)
    // Glowing laser beam strikes along central V seam (X=0) and fractures the V
    // =========================================================================
    else if (clampedTime <= 2.4) {
      const p = (clampedTime - 1.6) / 0.8; // 0 to 1

      if (camera) {
        camera.position.z = targetCameraZ;
      }

      // Laser drawing down across the full vertical seam
      const drawProgress = Math.min(1, p * 2.8);
      laserOpacity = p < 0.85 ? smoothstep(0, 0.25, p) : lerp(1, 0.7, (p - 0.85) / 0.15);
      const pulse = 1.0 + Math.sin(p * Math.PI * 10) * 0.45;

      if (laserMesh) {
        laserMesh.visible = true;
        laserMesh.scale.set(1.0, drawProgress, 1.0);
        laserMesh.position.y = 1.6 - (drawProgress * 1.6);
        laserMesh.material.opacity = laserOpacity * pulse * 0.98;
      }

      if (laserCore) {
        laserCore.visible = true;
        laserCore.scale.set(1.0, drawProgress, 1.0);
        laserCore.position.y = 1.6 - (drawProgress * 1.6);
        laserCore.material.opacity = laserOpacity * pulse;
      }

      if (laserLight) {
        laserLight.intensity = laserOpacity * 3.8;
        laserLight.position.y = 1.6 - (drawProgress * 3.2);
      }

      // Micro-separation showing the physical fracture line along X=0
      const fractureDistance = p > 0.3 ? lerp(0.0, 0.09, (p - 0.3) / 0.7) : 0.0;
      if (leftGroup) {
        leftGroup.position.x = -fractureDistance;
        leftGroup.position.z = 0;
        leftGroup.rotation.y = 0;
      }
      if (rightGroup) {
        rightGroup.position.x = fractureDistance;
        rightGroup.position.z = 0;
        rightGroup.rotation.y = 0;
      }

      aperture = 0;

      if (brandEl) {
        brandEl.style.opacity = '1.0';
        brandEl.style.transform = 'translate(-50%, 0) scale(1.0)';
      }

      if (leftDoorRef.current) leftDoorRef.current.style.transform = 'translateX(0%)';
      if (rightDoorRef.current) rightDoorRef.current.style.transform = 'translateX(0%)';
    }
    // =========================================================================
    // STAGE 3: Separate 3D Movement (2.4s – 3.8s)
    // Left group (M_Mesh + V_LeftWing) slides left; Right group (V_RightWing + R_Mesh) slides right
    // =========================================================================
    else if (clampedTime <= 3.8) {
      const p = (clampedTime - 2.4) / 1.4; // 0 to 1
      const ease = cubicBezierMech(p);

      // Camera pulls slightly back during massive gate opening for IMAX depth
      if (camera) {
        camera.position.z = lerp(targetCameraZ, targetCameraZ + 0.6, ease);
      }

      // Laser dissipates immediately
      const laserFade = Math.max(0, 1 - p * 4);
      if (laserMesh) {
        laserMesh.material.opacity = laserFade;
        laserMesh.visible = laserFade > 0.01;
      }
      if (laserCore) {
        laserCore.material.opacity = laserFade;
        laserCore.visible = laserFade > 0.01;
      }
      if (laserLight) laserLight.intensity = laserFade;

      // Heavy hydraulic blast gates sliding apart across the full screen
      const gateTargetX = 15.0;
      const currentGateOffset = lerp(0.09, gateTargetX, ease);
      const gateRotationY = lerp(0.0, 0.28, ease);

      if (leftGroup) {
        leftGroup.position.x = -currentGateOffset;
        leftGroup.rotation.y = -gateRotationY;
      }
      if (rightGroup) {
        rightGroup.position.x = currentGateOffset;
        rightGroup.rotation.y = gateRotationY;
      }

      // Sliding portal doors part open, revealing the live website filling the screen
      const doorOffset = (ease * 105).toFixed(2);
      if (leftDoorRef.current) leftDoorRef.current.style.transform = `translateX(-${doorOffset}%)`;
      if (rightDoorRef.current) rightDoorRef.current.style.transform = `translateX(${doorOffset}%)`;

      // Full-screen website reveal aperture expands
      aperture = ease;

      if (brandEl) {
        const fadeOut = Math.max(0, 1 - ease * 1.5);
        brandEl.style.opacity = fadeOut.toFixed(3);
        brandEl.style.transform = `translate(-50%, 0) scale(${lerp(1.0, 1.12, ease).toFixed(3)})`;
      }
    }
    // =========================================================================
    // STAGE 4: Homepage Reveal (3.8s – 4.6s)
    // Clean cinematic transition cleanly unmasking the live existing MVR homepage
    // =========================================================================
    else {
      const p = (clampedTime - 3.8) / 0.8; // 0 to 1
      const ease = smoothstep(0, 1, p);

      if (leftGroup) {
        leftGroup.position.x = lerp(-15.0, -19.0, ease);
        leftGroup.rotation.y = -0.28;
      }
      if (rightGroup) {
        rightGroup.position.x = lerp(15.0, 19.0, ease);
        rightGroup.rotation.y = 0.28;
      }

      if (leftDoorRef.current) leftDoorRef.current.style.transform = 'translateX(-105%)';
      if (rightDoorRef.current) rightDoorRef.current.style.transform = 'translateX(105%)';

      if (laserMesh) laserMesh.visible = false;
      if (laserCore) laserCore.visible = false;
      if (laserLight) laserLight.intensity = 0;

      aperture = 1.0;

      if (brandEl) {
        brandEl.style.opacity = '0';
      }

      if (clampedTime >= TOTAL_DURATION && !isFadingOut && !isCompleted) {
        completeIntro();
      }
    }

    // Apply portal rift flare along the parting center seam
    if (apertureEl) {
      apertureEl.style.setProperty('--reveal-progress', aperture.toFixed(4));
      const flareAlpha = aperture > 0 && aperture < 1 ? Math.sin(aperture * Math.PI) * 0.85 : 0;
      apertureEl.style.opacity = flareAlpha.toFixed(3);
    }

    // Apply progress track fill directly to DOM element
    if (progressBarRef.current) {
      const progressPercent = Math.min(100, (clampedTime / TOTAL_DURATION) * 100);
      progressBarRef.current.style.width = `${progressPercent.toFixed(1)}%`;
    }
  }, [completeIntro, computeTargetCameraZ, isFadingOut, isCompleted]);

  // Skip Intro action
  const handleSkip = useCallback(() => {
    applyTimelineState(TOTAL_DURATION);
    completeIntro();
  }, [applyTimelineState, completeIntro]);

  // Toggle browser native full screen mode
  const handleToggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;

    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(() => {
        setIsFullscreen(true);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
          setIsFullscreen(false);
        }).catch(() => {
          setIsFullscreen(false);
        });
      }
    }
  }, []);

  // Listen for fullscreen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Escape key listener for skipping intro
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isCompleted) {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSkip, isCompleted]);

  // Replay intro listener (if re-triggered)
  useEffect(() => {
    const handleReplayEvent = () => {
      setIsFadingOut(false);
      setIsCompleted(false);
      currentTimeRef.current = 0.0;
      isPlayingRef.current = true;
      lastTimeRef.current = performance.now();
      applyTimelineState(0.0);
    };

    window.addEventListener('mvr-replay-intro', handleReplayEvent);
    return () => window.removeEventListener('mvr-replay-intro', handleReplayEvent);
  }, [applyTimelineState]);

  // ---------------------------------------------------------------------------
  // Three.js 3D Full-Screen Scene Initialization
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!isVisible) return;
    if (!hasWebGL) {
      const timer = setTimeout(() => {
        completeIntro();
      }, 1500);
      return () => clearTimeout(timer);
    }

    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / height;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const targetZ = computeTargetCameraZ(aspect);
    const camera = new THREE.PerspectiveCamera(44, aspect, 0.1, 100);
    camera.position.set(0, 0, targetZ + 3.8); // Starts slightly back for Phase 1 fly-in
    cameraRef.current = camera;

    // 2. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;

    // Attach to DOM
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Cinematic Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfffaea, 2.4);
    keyLight.position.set(5, 7, 9);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x70a8f8, 1.2);
    fillLight.position.set(-7, -2, 6);
    scene.add(fillLight);

    const goldRimLight = new THREE.DirectionalLight(0xf5b800, 1.8);
    goldRimLight.position.set(0, -6, -4);
    scene.add(goldRimLight);

    const laserPointLight = new THREE.PointLight(0x00f0ff, 0, 15);
    laserPointLight.position.set(0, 0, 0.6);
    scene.add(laserPointLight);
    laserLightRef.current = laserPointLight;

    // 4. Materials
    // Brushed Titanium Alloy with High Specular Reflection
    const titaniumMaterial = new THREE.MeshStandardMaterial({
      color: 0xe6edf8,
      metalness: 0.92,
      roughness: 0.14,
      envMapIntensity: 1.8
    });

    // 24K Gold Mechanical Accents
    const goldAccentMaterial = new THREE.MeshStandardMaterial({
      color: 0xf5b800,
      metalness: 0.95,
      roughness: 0.18,
      emissive: 0x442c00,
      emissiveIntensity: 0.25
    });

    const ribMaterial = new THREE.MeshStandardMaterial({
      color: 0x121c33,
      metalness: 0.88,
      roughness: 0.32
    });

    const extrudeSettings = {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.045,
      bevelSegments: 5
    };

    // 5. Letter M Construction (Full-screen proportioned)
    const mShape = new THREE.Shape();
    mShape.moveTo(-1.05, -1.25);
    mShape.lineTo(-1.05, 1.25);
    mShape.lineTo(-0.58, 1.25);
    mShape.lineTo(0.0, -0.18);
    mShape.lineTo(0.58, 1.25);
    mShape.lineTo(1.05, 1.25);
    mShape.lineTo(1.05, -1.25);
    mShape.lineTo(0.65, -1.25);
    mShape.lineTo(0.65, 0.48);
    mShape.lineTo(0.0, -0.68);
    mShape.lineTo(-0.65, 0.48);
    mShape.lineTo(-0.65, -1.25);
    mShape.lineTo(-1.05, -1.25);

    const mGeometry = new THREE.ExtrudeGeometry(mShape, extrudeSettings);
    mGeometry.center();
    const mMesh = new THREE.Mesh(mGeometry, titaniumMaterial);
    mMesh.name = 'M_Mesh';
    mMesh.position.set(-2.35, 0, 0);

    // 6. Dual-Wing V Construction (Seam along X = 0)
    // 6A. V_LeftWing (Left half of V)
    const vLeftShape = new THREE.Shape();
    vLeftShape.moveTo(0.0, -1.25);   // Seam base
    vLeftShape.lineTo(-0.28, -1.25); // Outer base angle
    vLeftShape.lineTo(-1.22, 1.25);  // Up outer left diagonal
    vLeftShape.lineTo(-0.70, 1.25);  // Top notch
    vLeftShape.lineTo(0.0, -0.22);   // Down inner slope
    vLeftShape.lineTo(0.0, -1.25);   // Vertical seam along X = 0

    const vLeftGeometry = new THREE.ExtrudeGeometry(vLeftShape, extrudeSettings);
    const vLeftMesh = new THREE.Mesh(vLeftGeometry, titaniumMaterial);
    vLeftMesh.name = 'V_LeftWing';
    vLeftMesh.position.set(0, 0, -0.22);

    // 6B. V_RightWing (Right half of V)
    const vRightShape = new THREE.Shape();
    vRightShape.moveTo(0.0, -1.25);   // Seam base
    vRightShape.lineTo(0.0, -0.22);   // Vertical seam along X = 0
    vRightShape.lineTo(0.70, 1.25);   // Up inner slope
    vRightShape.lineTo(1.22, 1.25);   // Top notch
    vRightShape.lineTo(0.28, -1.25);  // Down outer right diagonal
    vRightShape.lineTo(0.0, -1.25);   // Seam base closure

    const vRightGeometry = new THREE.ExtrudeGeometry(vRightShape, extrudeSettings);
    const vRightMesh = new THREE.Mesh(vRightGeometry, titaniumMaterial);
    vRightMesh.name = 'V_RightWing';
    vRightMesh.position.set(0, 0, -0.22);

    // 7. Letter R Construction
    const rShape = new THREE.Shape();
    rShape.moveTo(-0.95, -1.25);
    rShape.lineTo(-0.95, 1.25);
    rShape.lineTo(0.32, 1.25);
    rShape.bezierCurveTo(0.95, 1.25, 0.95, 0.05, 0.32, 0.05);
    rShape.lineTo(0.92, -1.25);
    rShape.lineTo(0.42, -1.25);
    rShape.lineTo(-0.10, 0.05);
    rShape.lineTo(-0.50, 0.05);
    rShape.lineTo(-0.50, -1.25);
    rShape.lineTo(-0.95, -1.25);

    const rHole = new THREE.Path();
    rHole.moveTo(-0.50, 0.88);
    rHole.lineTo(0.28, 0.88);
    rHole.bezierCurveTo(0.60, 0.88, 0.60, 0.42, 0.28, 0.42);
    rHole.lineTo(-0.50, 0.42);
    rHole.lineTo(-0.50, 0.88);
    rShape.holes.push(rHole);

    const rGeometry = new THREE.ExtrudeGeometry(rShape, extrudeSettings);
    rGeometry.center();
    const rMesh = new THREE.Mesh(rGeometry, titaniumMaterial);
    rMesh.name = 'R_Mesh';
    rMesh.position.set(2.35, 0, 0);

    // 8. Mechanical Portal Frame Accents
    function createMechanicalRibs(isLeft) {
      const ribGroup = new THREE.Group();
      ribGroup.name = isLeft ? 'Left_Frame_Accents' : 'Right_Frame_Accents';
      const sideSign = isLeft ? -1 : 1;
      for (let i = -2; i <= 2; i++) {
        const boxGeom = new THREE.BoxGeometry(0.14, 0.26, 0.48);
        const rib = new THREE.Mesh(boxGeom, i === 0 ? goldAccentMaterial : ribMaterial);
        rib.position.set(sideSign * (3.8 + Math.abs(i) * 0.18), i * 0.60, 0);
        ribGroup.add(rib);
      }
      return ribGroup;
    }

    // 9. Portal Groups
    const leftPortalGroup = new THREE.Group();
    leftPortalGroup.name = 'Left_Portal_Group';
    leftPortalGroup.add(mMesh);
    leftPortalGroup.add(vLeftMesh);
    leftPortalGroup.add(createMechanicalRibs(true));
    scene.add(leftPortalGroup);
    leftGroupRef.current = leftPortalGroup;

    const rightPortalGroup = new THREE.Group();
    rightPortalGroup.name = 'Right_Portal_Group';
    rightPortalGroup.add(vRightMesh);
    rightPortalGroup.add(rMesh);
    rightPortalGroup.add(createMechanicalRibs(false));
    scene.add(rightPortalGroup);
    rightGroupRef.current = rightPortalGroup;

    // 10. Center Seam Laser (Luminous Quad along X = 0)
    const laserGlowGeom = new THREE.PlaneGeometry(0.12, 3.5);
    const laserGlowMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const laserMesh = new THREE.Mesh(laserGlowGeom, laserGlowMat);
    laserMesh.name = 'Center_Seam_Laser';
    laserMesh.position.set(0, 0, 0.26);
    scene.add(laserMesh);
    laserMeshRef.current = laserMesh;

    const laserCoreGeom = new THREE.PlaneGeometry(0.03, 3.5);
    const laserCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const laserCore = new THREE.Mesh(laserCoreGeom, laserCoreMat);
    laserCore.name = 'Laser_White_Core';
    laserCore.position.set(0, 0, 0.28);
    scene.add(laserCore);
    laserCoreRef.current = laserCore;

    // 11. Full-Screen Cosmic Particle Field (1,400 gold, cyan & starlight particles)
    const particleCount = 1400;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const cGold = new THREE.Color(0xf5b800);
    const cCyan = new THREE.Color(0x00f0ff);
    const cWhite = new THREE.Color(0xffffff);

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      particlePositions[idx] = (Math.random() - 0.5) * 28;
      particlePositions[idx + 1] = (Math.random() - 0.5) * 18;
      particlePositions[idx + 2] = (Math.random() - 0.5) * 20 - 2;

      const pick = Math.random();
      const col = pick > 0.6 ? cGold : pick > 0.25 ? cCyan : cWhite;
      particleColors[idx] = col.r;
      particleColors[idx + 1] = col.g;
      particleColors[idx + 2] = col.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });
    const particleField = new THREE.Points(particleGeometry, particleMaterial);
    particleField.name = 'Particle_Field';
    scene.add(particleField);
    particlesRef.current = particleField;

    // 12. Handle Window Resizing (Keeps MVR full screen)
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const asp = w / h;
      camera.aspect = asp;
      const targetZCalc = computeTargetCameraZ(asp);
      if (currentTimeRef.current >= 1.4) {
        camera.position.z = targetZCalc;
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Initial position setup at t = 0
    applyTimelineState(0.0);
    lastTimeRef.current = performance.now();

    // 13. Render & Animation Loop
    const animate = (now) => {
      animFrameRef.current = requestAnimationFrame(animate);

      if (isPlayingRef.current) {
        const delta = Math.min(0.05, (now - lastTimeRef.current) / 1000);
        lastTimeRef.current = now;

        const nextTime = currentTimeRef.current + delta;
        if (nextTime >= TOTAL_DURATION) {
          applyTimelineState(TOTAL_DURATION);
          completeIntro();
        } else {
          currentTimeRef.current = nextTime;
          applyTimelineState(nextTime);
        }
      } else {
        lastTimeRef.current = now;
      }

      // Ambient particle vortex motion
      if (particleField) {
        particleField.rotation.y += 0.0006;
        particleField.rotation.x += 0.0002;
      }

      renderer.render(scene, camera);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    // Cleanup on unmount
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      mGeometry.dispose();
      vLeftGeometry.dispose();
      vRightGeometry.dispose();
      rGeometry.dispose();
      particleGeometry.dispose();
      titaniumMaterial.dispose();
      goldAccentMaterial.dispose();
      ribMaterial.dispose();
      laserGlowMat.dispose();
      laserCoreMat.dispose();
      particleMaterial.dispose();
      renderer.dispose();
    };
  }, [isVisible, hasWebGL, applyTimelineState, completeIntro, computeTargetCameraZ]);

  // Unmount completely once fade transition finishes
  if (!isVisible || isCompleted) {
    return null;
  }

  return (
    <div
      className={`mvr-vsplit-overlay ${isFadingOut ? 'vsplit-completed' : ''} ${isFullscreen ? 'vsplit-fullscreen' : ''}`}
      role="region"
      aria-label="MVR 3D Full-Screen Access Intro Animation"
    >
      {/* 1. Full-Screen Portal Doors that split open to fill the screen with the website */}
      <div ref={leftDoorRef} className="vsplit-door door-left" aria-hidden="true" />
      <div ref={rightDoorRef} className="vsplit-door door-right" aria-hidden="true" />

      {/* 1B. Website Reveal Layer (Full-Screen Aperture Mask) */}
      <div ref={revealApertureRef} className="vsplit-reveal-aperture" aria-hidden="true" />

      {/* 2. WebGL 3D Canvas Mount (Full-Screen 3D Scene) */}
      <div ref={containerRef} className="vsplit-canvas-container" />

      {/* 2B. Non-WebGL Graceful Fallback */}
      {!hasWebGL && (
        <div className="vsplit-fallback-badge">
          <div className="vsplit-brand-monogram">MVR</div>
          <p>Accessing Madurai V Ramakrishnan Official Website...</p>
        </div>
      )}

      {/* 3. Cinematic Brand Subtitle (Positioned below the massive 3D MVR letters) */}
      <div ref={brandOverlayRef} className="vsplit-brand-overlay" aria-hidden="true">
        <div className="vsplit-brand-badge">
          <span className="vsplit-badge-dot" />
          <span>MADURAI V RAMAKRISHNAN</span>
        </div>
        <div className="vsplit-brand-creed">
          Inspire • Empower • Transform · Motivational Speaker
        </div>
      </div>

      {/* 4. Top Controls Bar: Fullscreen Access + Skip Intro */}
      <div className="vsplit-top-controls">
        <button
          type="button"
          className="vsplit-ctrl-btn vsplit-fullscreen-btn"
          onClick={handleToggleFullscreen}
          aria-label={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen Experience'}
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen Access'}
        >
          <span className="vsplit-ctrl-icon">{isFullscreen ? '🗗' : '⛶'}</span>
          <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
        </button>

        <button
          type="button"
          className="vsplit-ctrl-btn vsplit-skip-btn"
          onClick={handleSkip}
          aria-label="Skip 3D opening intro and enter website immediately (or press Esc)"
          title="Press Esc or click to enter website immediately"
        >
          <span>Skip Intro</span>
          <span className="vsplit-ctrl-icon">→</span>
        </button>
      </div>

      {/* 5. Subtle Progress Bar Indicator */}
      <div className="vsplit-progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="vsplit-progress-fill" style={{ width: '0%' }} />
      </div>
    </div>
  );
};
