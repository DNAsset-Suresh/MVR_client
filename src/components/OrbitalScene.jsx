import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Decorative only: hero content, buttons, and accessibility remain fully usable without WebGL.
export default function OrbitalScene({ enabled }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const isCompactViewport = window.innerWidth <= 768;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isCompactViewport,
        powerPreference: isCompactViewport ? 'low-power' : 'high-performance'
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompactViewport ? 1.25 : 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    camera.position.set(0, 0.08, 8.6);

    const sculpture = new THREE.Group();
    sculpture.rotation.set(0.32, -0.28, -0.14);
    scene.add(sculpture);

    const geometries = [];
    const materials = [];

    // Studio Lighting for Reflective Metallic Gold on White Background
    scene.add(new THREE.HemisphereLight(0xffffff, 0xf2dfc0, 2.8));
    const keyLight = new THREE.DirectionalLight(0xfff4dc, 3.6);
    keyLight.position.set(3.5, 4.5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf5c76b, 2.4);
    rimLight.position.set(-4.5, -2.5, 4);
    scene.add(rimLight);

    const sparkLight = new THREE.PointLight(0xd9a441, 4.5, 14);
    sparkLight.position.set(1.8, 1.5, 3.2);
    scene.add(sparkLight);

    const goldRingMatPrimary = new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      metalness: 0.92,
      roughness: 0.16,
      transparent: true,
      opacity: 0.92
    });
    const goldRingMatChampagne = new THREE.MeshStandardMaterial({
      color: 0xf5c76b,
      metalness: 0.88,
      roughness: 0.2,
      transparent: true,
      opacity: 0.82
    });
    const goldSphereMat = new THREE.MeshStandardMaterial({
      color: 0xe6b856,
      metalness: 0.95,
      roughness: 0.12
    });
    const goldFacetMat = new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      metalness: 0.9,
      roughness: 0.18
    });
    materials.push(goldRingMatPrimary, goldRingMatChampagne, goldSphereMat, goldFacetMat);

    // Multiple Large Metallic Gold Orbital Rings
    const ringConfigs = [
      { radius: 1.92, tube: 0.022, mat: goldRingMatPrimary, rot: [0.2, 0.1, 0] },
      { radius: 2.12, tube: 0.017, mat: goldRingMatChampagne, rot: [1.18, 0.38, 0.25] },
      { radius: 2.34, tube: 0.014, mat: goldRingMatPrimary, rot: [0.45, 1.12, -0.2] },
      { radius: 2.52, tube: 0.011, mat: goldRingMatChampagne, rot: [-0.85, 0.55, 0.4] }
    ];

    const ringMeshes = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, isCompactViewport ? 10 : 14, isCompactViewport ? 88 : 140);
      geometries.push(geo);
      const mesh = new THREE.Mesh(geo, cfg.mat);
      mesh.rotation.set(...cfg.rot);
      sculpture.add(mesh);
      return mesh;
    });

    // Reflective Orbiting Gold Spheres + Sculptural Polyhedron
    const sphereSpecs = [
      { size: 0.15, r: 2.15, speed: 0.55, phase: 0.2, tilt: 0.4 },
      { size: 0.11, r: 2.38, speed: -0.42, phase: 2.1, tilt: -0.55 },
      { size: 0.18, r: 1.98, speed: 0.36, phase: 3.9, tilt: 0.85 },
      { size: 0.09, r: 2.54, speed: 0.62, phase: 5.0, tilt: -0.25 },
      { size: 0.12, r: 2.26, speed: -0.48, phase: 1.1, tilt: 1.05 }
    ];

    const sphereGeoBase = new THREE.SphereGeometry(1, isCompactViewport ? 14 : 24, isCompactViewport ? 14 : 24);
    geometries.push(sphereGeoBase);

    const orbitingSpheres = sphereSpecs.map((spec) => {
      const orb = new THREE.Mesh(sphereGeoBase, goldSphereMat);
      orb.scale.setScalar(spec.size);
      sculpture.add(orb);
      return { mesh: orb, ...spec };
    });

    const prismGeo = new THREE.OctahedronGeometry(0.24, 0);
    geometries.push(prismGeo);
    const prism = new THREE.Mesh(prismGeo, goldFacetMat);
    prism.position.set(1.85, 0.78, 0.38);
    sculpture.add(prism);

    // Custom WebGL Shader for Floating Luminous Gold Particles
    const particleCount = isCompactViewport ? 55 : 135;
    const pointsGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      const goldenAngle = i * 2.39996323;
      const radial = 1.65 + (i % 11) * 0.14;
      positions[i * 3] = Math.cos(goldenAngle) * radial;
      positions[i * 3 + 1] = Math.sin(goldenAngle) * radial * 0.92;
      positions[i * 3 + 2] = Math.sin(i * 1.45) * 1.35;
      scales[i] = 0.65 + (i % 5) * 0.28;
      phases[i] = i * 0.37;
    }

    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pointsGeometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    pointsGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometries.push(pointsGeometry);

    const particleShaderMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
        uColorCore: { value: new THREE.Color(0xf5c76b) },
        uColorRim: { value: new THREE.Color(0xc98f24) }
      },
      vertexShader: `
        attribute float aScale;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vTwinkle;
        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 0.9 + aPhase) * 0.08;
          pos.x += cos(uTime * 0.7 + aPhase) * 0.06;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = (28.0 * aScale * uPixelRatio) / max(-mvPosition.z, 1.0);
          vTwinkle = 0.55 + 0.45 * sin(uTime * 2.1 + aPhase);
        }
      `,
      fragmentShader: `
        uniform vec3 uColorCore;
        uniform vec3 uColorRim;
        varying float vTwinkle;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          float strength = pow(1.0 - (d * 2.0), 1.85);
          vec3 col = mix(uColorRim, uColorCore, strength);
          gl_FragColor = vec4(col, strength * 0.78 * vTwinkle);
        }
      `
    });
    materials.push(particleShaderMat);

    const particleCloud = new THREE.Points(pointsGeometry, particleShaderMat);
    scene.add(particleCloud);

    let frame = 0;
    let visible = true;
    let contextLost = false;
    let lastTime = 0;
    let phase = 0;
    const pointer = { x: 0, y: 0 };

    const updateOrbits = (t) => {
      ringMeshes[0].rotation.z = t * 0.08;
      ringMeshes[1].rotation.y = 0.38 + t * 0.11;
      ringMeshes[2].rotation.x = 0.45 - t * 0.07;
      ringMeshes[3].rotation.z = 0.4 + t * 0.06;

      orbitingSpheres.forEach((s) => {
        const a = s.phase + t * s.speed;
        s.mesh.position.set(
          Math.cos(a) * s.r,
          Math.sin(a) * s.r * Math.cos(s.tilt),
          Math.sin(a) * s.r * Math.sin(s.tilt)
        );
      });
      prism.rotation.y = t * 0.45;
      prism.rotation.x = t * 0.25;
      particleCloud.rotation.y = -t * 0.04;
      particleShaderMat.uniforms.uTime.value = t;
    };

    const render = () => renderer.render(scene, camera);

    function tick(time) {
      frame = 0;
      if (!enabled || !visible || document.hidden || contextLost) return;
      if (!lastTime) lastTime = time;
      phase += Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      sculpture.rotation.y += (-0.28 + phase * 0.06 + pointer.x * 0.22 - sculpture.rotation.y) * 0.06;
      sculpture.rotation.x += (0.32 + pointer.y * 0.18 - sculpture.rotation.x) * 0.06;
      camera.position.x += (pointer.x * 0.32 - camera.position.x) * 0.05;
      camera.position.y += (0.08 - pointer.y * 0.24 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      updateOrbits(phase);
      render();
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      updateOrbits(phase);
      if (!contextLost) render();
      if (enabled && visible && !document.hidden && !contextLost) {
        frame = requestAnimationFrame(tick);
      }
    }

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(Math.max(width, 1), Math.max(height, 1));
      camera.aspect = Math.max(width, 1) / Math.max(height, 1);
      camera.updateProjectionMatrix();
      sync();
    };

    const pointerMove = (event) => {
      if (!enabled || event.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      pointer.y = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    };

    const surface = host.closest('.mvr-portrait-stage') || host.closest('.mvr-premium-hero');
    surface?.addEventListener('pointermove', pointerMove, { passive: true });
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      sync();
    });
    intersection.observe(host);

    const lost = (event) => {
      event.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frame);
    };
    const restored = () => {
      contextLost = false;
      sync();
    };

    renderer.domElement.addEventListener('webglcontextlost', lost);
    renderer.domElement.addEventListener('webglcontextrestored', restored);
    document.addEventListener('visibilitychange', sync);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', sync);
      surface?.removeEventListener('pointermove', pointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.domElement.removeEventListener('webglcontextrestored', restored);
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [enabled]);

  return <div className="mvr-orbital-canvas" ref={hostRef} aria-hidden="true" />;
}
