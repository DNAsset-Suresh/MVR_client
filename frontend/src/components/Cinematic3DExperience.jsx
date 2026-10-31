import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import cosmicStageImg from '../assets/cosmic-mic-stage.jpg';

// Detect WebGL availability safely
const isWebGLAvailable = () => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
};

export const Cinematic3DExperience = () => {
  const containerRef = useRef(null);
  const backdropRef = useRef(null);
  const [webGLSupported, setWebGLSupported] = useState(true);
  const animationFrameIdRef = useRef(null);
  const isTabVisibleRef = useRef(true);

  // Smoothed mouse & scroll coordinates
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const scrollRef = useRef({ y: 0, targetY: 0 });

  const initScene = useCallback(() => {
    const container = containerRef.current;
    if (!container || !isWebGLAvailable()) {
      setWebGLSupported(false);
      return null;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = window.innerWidth < 768;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040817, 0.016);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, isMobile ? 12.0 : 10.0);

    // 2. High-Performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 3. Cinematic Lighting System
    // A. Celestial Sunbeams Key Light
    const sunbeamLight = new THREE.DirectionalLight(0xfff0d0, 4.0);
    sunbeamLight.position.set(-8, 10, 6);
    scene.add(sunbeamLight);

    // B. Deep Violet & Cool Teal Cosmic Fill Lights
    const nebulaLight = new THREE.DirectionalLight(0x7c3aed, 2.2);
    nebulaLight.position.set(8, -6, -4);
    scene.add(nebulaLight);

    const tealFillLight = new THREE.DirectionalLight(0x00f0ff, 1.8);
    tealFillLight.position.set(-6, -5, 3);
    scene.add(tealFillLight);

    // C. Warm Ambient Fill
    const ambientLight = new THREE.AmbientLight(0x12172f, 1.8);
    scene.add(ambientLight);

    // D. Local Point Lights inside Floating Geometric Sculptures
    const amberPointLight = new THREE.PointLight(0xf5b800, 4.0, 16);
    amberPointLight.position.set(4.2, 2.4, 0);
    scene.add(amberPointLight);

    const cyanPointLight = new THREE.PointLight(0x00f0ff, 3.8, 14);
    cyanPointLight.position.set(-4.8, 3.2, 0);
    scene.add(cyanPointLight);

    // 4. Zero-Gravity Geometric Sculptures & Knowledge Monolith
    const sceneGroup = new THREE.Group();
    scene.add(sceneGroup);

    // --- MATERIALS ---
    const prismaticGlassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0x0a1428,
      roughness: 0.04,
      metalness: 0.08,
      transmission: 0.94,
      ior: 1.58,
      thickness: 1.6,
      reflectivity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.92,
    });

    const goldenGlassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffecc8,
      emissive: 0x3d1a04,
      roughness: 0.06,
      metalness: 0.12,
      transmission: 0.9,
      ior: 1.52,
      thickness: 1.4,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });

    const goldenWireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0xf5b800,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });

    const cyanWireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });

    const luminousRingCyanMaterial = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });

    const luminousRingGoldMaterial = new THREE.MeshBasicMaterial({
      color: 0xf5b800,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });

    // --- OBJECT 1: Central Rotating 3D MVR Knowledge Monolith & Luminous Orbital Rings ---
    const knowledgeGroup = new THREE.Group();
    knowledgeGroup.position.set(isMobile ? 2.0 : 4.2, 2.4, -0.8);

    // MVR Titanium & 24K Gold Materials (Matching Cinematic Intro Animation)
    const mvrTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0xe6edf8,
      metalness: 0.92,
      roughness: 0.14,
    });
    const mvrGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf5b800,
      metalness: 0.95,
      roughness: 0.18,
      emissive: 0x3d2800,
      emissiveIntensity: 0.25,
    });

    const mvrExtrudeSettings = {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.038,
      bevelSegments: 4,
    };

    // 1A. Letter M Geometry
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

    const mGeo = new THREE.ExtrudeGeometry(mShape, mvrExtrudeSettings);
    mGeo.center();
    const mMesh = new THREE.Mesh(mGeo, mvrTitaniumMat);
    mMesh.position.set(-1.42, 0, 0);

    // 1B. Central Dynamic Wedge V Geometry
    const vShape = new THREE.Shape();
    vShape.moveTo(0.0, -1.25);
    vShape.lineTo(-1.22, 1.25);
    vShape.lineTo(-0.70, 1.25);
    vShape.lineTo(0.0, -0.22);
    vShape.lineTo(0.70, 1.25);
    vShape.lineTo(1.22, 1.25);
    vShape.lineTo(0.28, -1.25);
    vShape.lineTo(0.0, -1.25);

    const vGeo = new THREE.ExtrudeGeometry(vShape, mvrExtrudeSettings);
    vGeo.center();
    const vMesh = new THREE.Mesh(vGeo, mvrGoldMat);
    vMesh.position.set(0, 0, 0.06);

    // 1C. Letter R Geometry with Counter Hole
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

    const rGeo = new THREE.ExtrudeGeometry(rShape, mvrExtrudeSettings);
    rGeo.center();
    const rMesh = new THREE.Mesh(rGeo, mvrTitaniumMat);
    rMesh.position.set(1.42, 0, 0);

    // 1D. 3D MVR Monolith Cluster
    const mvrMonolithGroup = new THREE.Group();
    mvrMonolithGroup.name = 'Hero_MVR_3D_Monolith';
    mvrMonolithGroup.add(mMesh);
    mvrMonolithGroup.add(vMesh);
    mvrMonolithGroup.add(rMesh);
    const mvrMonolithScale = isMobile ? 0.42 : 0.54;
    mvrMonolithGroup.scale.set(mvrMonolithScale, mvrMonolithScale, mvrMonolithScale);
    knowledgeGroup.add(mvrMonolithGroup);

    // Subtle Crystalline Cage
    const icosahedronGeo = new THREE.IcosahedronGeometry(isMobile ? 1.35 : 1.75, 0);
    const mainIcosahedron = new THREE.Mesh(icosahedronGeo, goldenGlassMaterial);
    knowledgeGroup.add(mainIcosahedron);

    // Inner Neural Wireframe Lattice
    const innerIcoGeo = new THREE.IcosahedronGeometry(isMobile ? 0.85 : 1.15, 1);
    const innerIcoMesh = new THREE.Mesh(innerIcoGeo, goldenWireframeMaterial);
    mainIcosahedron.add(innerIcoMesh);

    // Concentric Luminous Orbital Rings (Representing Continuous Growth & Vision)
    const ringOuterGeo = new THREE.TorusGeometry(isMobile ? 1.75 : 2.35, 0.034, 16, 90);
    const ringOuterMesh = new THREE.Mesh(ringOuterGeo, luminousRingCyanMaterial);
    ringOuterMesh.rotation.x = Math.PI / 3;
    knowledgeGroup.add(ringOuterMesh);

    const ringInnerGeo = new THREE.TorusGeometry(isMobile ? 1.45 : 1.95, 0.028, 16, 90);
    const ringInnerMesh = new THREE.Mesh(ringInnerGeo, luminousRingGoldMaterial);
    ringInnerMesh.rotation.y = Math.PI / 4;
    knowledgeGroup.add(ringInnerMesh);

    sceneGroup.add(knowledgeGroup);

    // --- OBJECT 2: Prismatic Holographic Glass Cube (Floating Top-Left) ---
    const cubeGeo1 = new THREE.BoxGeometry(isMobile ? 0.95 : 1.25, isMobile ? 0.95 : 1.25, isMobile ? 0.95 : 1.25);
    const floatCube1 = new THREE.Mesh(cubeGeo1, prismaticGlassMaterial);
    floatCube1.position.set(isMobile ? -2.6 : -4.8, 3.2, -1.2);

    const innerCubeGeo1 = new THREE.BoxGeometry(0.7, 0.7, 0.7);
    const innerCube1 = new THREE.Mesh(innerCubeGeo1, cyanWireframeMaterial);
    floatCube1.add(innerCube1);
    sceneGroup.add(floatCube1);

    // --- OBJECT 3: Secondary Floating Prismatic Cube (Floating Mid-Right) ---
    const cubeGeo2 = new THREE.BoxGeometry(0.85, 0.85, 0.85);
    const floatCube2 = new THREE.Mesh(cubeGeo2, goldenGlassMaterial);
    floatCube2.position.set(isMobile ? 2.2 : 4.5, -1.6, -0.6);

    const innerCube2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), goldenWireframeMaterial);
    floatCube2.add(innerCube2);
    sceneGroup.add(floatCube2);

    // --- OBJECT 4: Drifting Polyhedral Crystals ---
    const smallCrystals = [];
    const crystalGeo = new THREE.OctahedronGeometry(0.38, 0);
    for (let i = 0; i < 7; i++) {
      const crystalMesh = new THREE.Mesh(crystalGeo, i % 2 === 0 ? goldenGlassMaterial : prismaticGlassMaterial);
      const isRightSide = i < 5;
      const x = isRightSide ? 2.5 + Math.random() * 3.0 : -4.5 - Math.random() * 1.5;
      const y = isRightSide ? (Math.random() - 0.5) * 6.0 : (Math.random() > 0.5 ? 2.8 + Math.random() : -2.8 - Math.random());
      crystalMesh.position.set(x, y, (Math.random() - 0.5) * 3.0);
      crystalMesh.userData = {
        baseX: crystalMesh.position.x,
        baseY: crystalMesh.position.y,
        baseZ: crystalMesh.position.z,
        rotSpeedX: (0.2 + Math.random() * 0.4) * (Math.random() > 0.5 ? 1 : -1),
        rotSpeedY: (0.2 + Math.random() * 0.4) * (Math.random() > 0.5 ? 1 : -1),
        bobSpeed: 0.6 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      };
      smallCrystals.push(crystalMesh);
      sceneGroup.add(crystalMesh);
    }

    // --- OBJECT 5: Controlled Stardust Particle Vortex ---
    const particleCount = isMobile ? 700 : 1600;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleAngles = new Float32Array(particleCount);
    const particleRadii = new Float32Array(particleCount);
    const particleSpeeds = new Float32Array(particleCount);

    const colorGold = new THREE.Color(0xf5b800);
    const colorCyan = new THREE.Color(0x00f0ff);
    const colorIvory = new THREE.Color(0xfff8eb);

    for (let p = 0; p < particleCount; p++) {
      const idx = p * 3;
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.0 + Math.random() * 12.0;
      const heightVal = (Math.random() - 0.5) * 14.0;

      particlePositions[idx] = Math.cos(angle) * radius;
      particlePositions[idx + 1] = heightVal;
      particlePositions[idx + 2] = Math.sin(angle) * radius - 2.0;

      particleAngles[p] = angle;
      particleRadii[p] = radius;
      particleSpeeds[p] = 0.15 + Math.random() * 0.35;

      const randColor = Math.random();
      const pColor = randColor > 0.5 ? colorGold : randColor > 0.2 ? colorCyan : colorIvory;
      particleColors[idx] = pColor.r;
      particleColors[idx + 1] = pColor.g;
      particleColors[idx + 2] = pColor.b;
    }

    const vortexGeometry = new THREE.BufferGeometry();
    vortexGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    vortexGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const vortexMaterial = new THREE.PointsMaterial({
      size: isMobile ? 0.06 : 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const vortexPoints = new THREE.Points(vortexGeometry, vortexMaterial);
    scene.add(vortexPoints);

    // --- OBJECT 6: Volumetric Sunbeam Light Rays ---
    const raysGroup = new THREE.Group();
    scene.add(raysGroup);

    const rayGeo = new THREE.PlaneGeometry(0.8, 16);
    const rayMaterial = new THREE.MeshBasicMaterial({
      color: 0xfff3d6,
      transparent: true,
      opacity: 0.045,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    for (let r = 0; r < 5; r++) {
      const rayMesh = new THREE.Mesh(rayGeo, rayMaterial);
      rayMesh.position.set(-3.5 - r * 1.2, 3.0 - r * 0.8, -1.0 - r * 0.4);
      rayMesh.rotation.z = Math.PI / 4.2;
      rayMesh.rotation.y = -Math.PI / 12;
      rayMesh.scale.x = 1.0 + r * 0.4;
      raysGroup.add(rayMesh);
    }

    // 7. Event Handlers: Mouse Parallax & Scroll Depth
    const handleMouseMove = (e) => {
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleScroll = () => {
      scrollRef.current.targetY = window.scrollY || window.pageYOffset || 0;
    };

    const handleResize = () => {
      const newWidth = container.clientWidth || window.innerWidth;
      const newHeight = container.clientHeight || window.innerHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
    };

    const handleVisibilityChange = () => {
      isTabVisibleRef.current = !document.hidden;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 8. Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);

      if (!isTabVisibleRef.current) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Smooth mouse lerping
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.045;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.045;

      // Smooth scroll lerping
      scrollRef.current.y += (scrollRef.current.targetY - scrollRef.current.y) * 0.055;

      // Parallax update on background artwork layer
      if (backdropRef.current) {
        const bgX = (mouseRef.current.x * 12) - 45;
        const bgY = mouseRef.current.y * 10;
        const bgScale = 1.05 + Math.sin(elapsed * 0.15) * 0.02;
        backdropRef.current.style.transform = `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0) scaleX(-1) scale(${bgScale.toFixed(3)})`;
      }

      if (!prefersReducedMotion) {
        // Phase A Opening Emergence Easing (0.0s to 1.5s)
        const openProgress = Math.min(1.0, elapsed / 1.5);
        const easeOpen = 1 - Math.pow(1 - openProgress, 3); // Smooth cubic ease-out

        sunbeamLight.intensity = 4.0 * easeOpen;
        ambientLight.intensity = 1.8 * easeOpen;
        nebulaLight.intensity = 2.2 * easeOpen;
        tealFillLight.intensity = 1.8 * easeOpen;

        // Camera parallax & scroll glide with Phase A entrance dolly
        const scrollFactor = Math.min(scrollRef.current.y / 1100, 1.8);
        const baseZ = (isMobile ? 12.0 : 10.0) + (1.0 - easeOpen) * 2.5;
        camera.position.x = mouseRef.current.x * 1.1;
        camera.position.y = mouseRef.current.y * 0.8 - scrollFactor * 1.4;
        camera.position.z = baseZ + scrollFactor * 2.0;
        camera.lookAt(mouseRef.current.x * 0.4, -scrollFactor * 0.6, 0);

        // Gentle scale-in during Phase A
        if (openProgress < 1.0) {
          sceneGroup.scale.setScalar(0.75 + easeOpen * 0.25);
        } else {
          sceneGroup.scale.setScalar(1.0);
        }

        // A. Rotate Central 3D MVR Knowledge Monolith & Rings
        mvrMonolithGroup.rotation.y += 0.32 * delta;
        mvrMonolithGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.12;
        mainIcosahedron.rotation.y -= 0.18 * delta;
        mainIcosahedron.rotation.x = Math.sin(elapsed * 0.4) * 0.18;
        knowledgeGroup.position.y = (isMobile ? 2.0 : 2.4) + Math.sin(elapsed * 0.55) * 0.26;
        innerIcoMesh.rotation.y -= 0.55 * delta;
        innerIcoMesh.rotation.z += 0.35 * delta;

        ringOuterMesh.rotation.z += 0.45 * delta;
        ringOuterMesh.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.3) * 0.15;
        ringInnerMesh.rotation.z -= 0.6 * delta;
        ringInnerMesh.rotation.y = Math.PI / 4 + Math.cos(elapsed * 0.35) * 0.18;

        // B. Rotate & Float Prismatic Cube 1
        floatCube1.rotation.x += 0.35 * delta;
        floatCube1.rotation.y += 0.45 * delta;
        floatCube1.position.y = 3.2 + Math.sin(elapsed * 0.65 + 1.2) * 0.24;
        innerCube1.rotation.y -= 0.6 * delta;

        // C. Rotate & Float Prismatic Cube 2
        floatCube2.rotation.y -= 0.3 * delta;
        floatCube2.rotation.z += 0.4 * delta;
        floatCube2.position.y = -1.6 + Math.cos(elapsed * 0.7 + 2.0) * 0.22;

        // D. Drifting Small Crystals
        smallCrystals.forEach((c) => {
          c.rotation.x += c.userData.rotSpeedX * delta;
          c.rotation.y += c.userData.rotSpeedY * delta;
          c.position.y = c.userData.baseY + Math.sin(elapsed * c.userData.bobSpeed + c.userData.phase) * 0.3;
        });

        // E. Swirl Particle Vortex
        const positions = vortexGeometry.attributes.position.array;
        for (let p = 0; p < particleCount; p++) {
          const idx = p * 3;
          particleAngles[p] += particleSpeeds[p] * 0.015;
          const currentRadius = particleRadii[p] + Math.sin(elapsed * 0.8 + p) * 0.35;
          positions[idx] = Math.cos(particleAngles[p]) * currentRadius;
          positions[idx + 2] = Math.sin(particleAngles[p]) * currentRadius - 2.0;
        }
        vortexGeometry.attributes.position.needsUpdate = true;
        vortexPoints.rotation.y = elapsed * 0.02;

        // F. Sunbeam Light Breathing
        raysGroup.children.forEach((ray, idx) => {
          ray.material.opacity = 0.04 + Math.sin(elapsed * 0.8 + idx) * 0.018;
        });

        // Dynamic local point light orbits
        amberPointLight.position.x = knowledgeGroup.position.x;
        amberPointLight.position.y = knowledgeGroup.position.y;
        amberPointLight.intensity = 3.8 + Math.sin(elapsed * 2.5) * 0.8;

        cyanPointLight.position.x = floatCube1.position.x;
        cyanPointLight.position.y = floatCube1.position.y;
        cyanPointLight.intensity = 3.4 + Math.cos(elapsed * 2.8) * 0.7;
      }

      renderer.render(scene, camera);
    };

    animate();

    // 9. Cleanup Resources
    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }

      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      try {
        mGeo.dispose();
        vGeo.dispose();
        rGeo.dispose();
        mvrTitaniumMat.dispose();
        mvrGoldMat.dispose();

        icosahedronGeo.dispose();
        innerIcoGeo.dispose();
        ringOuterGeo.dispose();
        ringInnerGeo.dispose();
        cubeGeo1.dispose();
        innerCubeGeo1.dispose();
        cubeGeo2.dispose();
        crystalGeo.dispose();
        vortexGeometry.dispose();
        rayGeo.dispose();

        prismaticGlassMaterial.dispose();
        goldenGlassMaterial.dispose();
        goldenWireframeMaterial.dispose();
        cyanWireframeMaterial.dispose();
        luminousRingCyanMaterial.dispose();
        luminousRingGoldMaterial.dispose();
        vortexMaterial.dispose();
        rayMaterial.dispose();

        renderer.dispose();

        if (renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      } catch (err) {
        console.warn('[ThreeJS Cleanup Warning]:', err);
      }
    };
  }, []);

  useEffect(() => {
    const cleanup = initScene();
    return () => {
      if (cleanup) cleanup();
    };
  }, [initScene]);

  return (
    <div className="cinematic-3d-wrapper" aria-hidden="true">
      {/* 1. High-Resolution Cosmic Microphone Stage Backdrop with Parallax */}
      <div className="cosmic-stage-backdrop-container">
        <div
          ref={backdropRef}
          className="cosmic-stage-backdrop"
          style={{ backgroundImage: `url(${cosmicStageImg})` }}
        />
        <div className="cosmic-backdrop-overlay" />
      </div>

      {/* 2. 3D WebGL Canvas Layer (Central Knowledge Monolith, Luminous Rings, Particle Vortex, Prismatic Cubes) */}
      <div ref={containerRef} className="cinematic-webgl-canvas" />

      {/* 3. Volumetric Atmospheric Light Beams & Sunbeam Sweeps */}
      <div className="cinematic-sunbeam-stream stream-1" />
      <div className="cinematic-sunbeam-stream stream-2" />

      {/* 4. Nebula & Liquid Chrome Caustic Glows */}
      <div className="cinematic-nebula-glow glow-cyan" />
      <div className="cinematic-nebula-glow glow-violet" />
      <div className="cinematic-nebula-glow glow-coral" />
      <div className="cinematic-vignette-overlay" />

      {/* 5. Graceful CSS Fallback (if WebGL is disabled or unsupported) */}
      {!webGLSupported && (
        <div className="cinematic-webgl-fallback">
          <div className="fallback-orb orb-primary" />
          <div className="fallback-orb orb-secondary" />
          <div className="fallback-mesh-grid" />
        </div>
      )}
    </div>
  );
};
