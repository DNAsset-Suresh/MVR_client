import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import heroVideo from '../assets/gemini_generated_video_e87e998a.mp4';
import './AnimationIntro.css';

/**
 * Master switches:
 * - ENABLE_ANIMATION_INTRO: Toggle intro on/off
 * - INTRO_MODE: '3d' for 3D Holographic WebGL Scene, 'cinematic-2d' for full-bleed video
 * - INTRO_DURATION_SECONDS: Target runtime (5 seconds)
 */
export const ENABLE_ANIMATION_INTRO = false;
export const INTRO_MODE = '3d'; // '3d' | 'cinematic-2d'
export const INTRO_DURATION_SECONDS = 5.0;

const INTRO_STORAGE_KEY = 'mvr_intro_completed';

// Detect WebGL capability safely
const isWebGLSupported = () => {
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

export const AnimationIntro = ({ onIntroComplete }) => {
  const [isVisible, setIsVisible] = useState(() => {
    if (!ENABLE_ANIMATION_INTRO) return false;
    if (typeof window === 'undefined') return false;

    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === 'false') return false;
    if (params.get('intro') === 'true') return true;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }

    try {
      const alreadyCompleted = sessionStorage.getItem(INTRO_STORAGE_KEY);
      return !alreadyCompleted;
    } catch {
      return true;
    }
  });

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);

  const videoRef = useRef(null);
  const threeContainerRef = useRef(null);
  const completionTriggeredRef = useRef(false);

  // Transition from Intro to Homepage
  const finishIntro = useCallback(() => {
    if (completionTriggeredRef.current) return;
    completionTriggeredRef.current = true;

    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');
    } catch {}

    setIsFadingOut(true);

    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch {}
    }

    if (onIntroComplete) {
      onIntroComplete();
    }

    setTimeout(() => {
      setIsVisible(false);
    }, 700);
  }, [onIntroComplete]);

  // Video Autoplay & Compliance
  useEffect(() => {
    if (!isVisible) return;

    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('autoplay', '');

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setAutoplayBlocked(false))
        .catch((err) => {
          console.warn('[MVR Intro] Autoplay requires user interaction:', err);
          setAutoplayBlocked(true);
        });
    }

    const handleFirstGesture = () => {
      if (video && video.paused && !completionTriggeredRef.current) {
        video
          .play()
          .then(() => setAutoplayBlocked(false))
          .catch(() => {});
      }
    };

    window.addEventListener('click', handleFirstGesture, { once: true, passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true, passive: true });

    return () => {
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
    };
  }, [isVisible]);

  // 3D WebGL Holographic Canvas Initialization
  useEffect(() => {
    if (!isVisible || INTRO_MODE !== '3d' || !isWebGLSupported()) return;

    const container = threeContainerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x02040a, 0.035);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 0, 9.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 2. Video Texture onto 3D Curved Holographic Screen
    const videoTexture = new THREE.VideoTexture(video);
    videoTexture.minFilter = THREE.LinearFilter;
    videoTexture.magFilter = THREE.LinearFilter;
    videoTexture.format = THREE.RGBAFormat;
    videoTexture.colorSpace = THREE.SRGBColorSpace;

    // Curved display geometry
    const curveRadius = 11;
    const screenHeight = 5.8;
    const screenGeometry = new THREE.CylinderGeometry(
      curveRadius,
      curveRadius,
      screenHeight,
      64,
      1,
      true,
      Math.PI * 0.84,
      Math.PI * 0.32
    );

    const screenMaterial = new THREE.MeshBasicMaterial({
      map: videoTexture,
      side: THREE.DoubleSide,
    });

    const screenMesh = new THREE.Mesh(screenGeometry, screenMaterial);
    screenMesh.position.set(0, 0, -1);
    scene.add(screenMesh);

    // Holographic Edge Glow Frame
    const frameGeometry = new THREE.CylinderGeometry(
      curveRadius + 0.05,
      curveRadius + 0.05,
      screenHeight + 0.15,
      64,
      1,
      true,
      Math.PI * 0.835,
      Math.PI * 0.33
    );
    const frameMaterial = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const frameMesh = new THREE.Mesh(frameGeometry, frameMaterial);
    frameMesh.position.set(0, 0, -1);
    scene.add(frameMesh);

    // 3. Floating 3D Cosmic Particle Vortex
    const particleCount = 1200;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const colorGold = new THREE.Color(0xf5b800);
    const colorCyan = new THREE.Color(0x00f0ff);
    const colorViolet = new THREE.Color(0x8b5cf6);

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      particlePositions[idx] = (Math.random() - 0.5) * 22;
      particlePositions[idx + 1] = (Math.random() - 0.5) * 14;
      particlePositions[idx + 2] = (Math.random() - 0.5) * 16;

      const mixedColor = Math.random() > 0.6 ? colorGold : Math.random() > 0.3 ? colorCyan : colorViolet;
      particleColors[idx] = mixedColor.r;
      particleColors[idx + 1] = mixedColor.g;
      particleColors[idx + 2] = mixedColor.b;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });

    const particleField = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleField);

    // 4. Subtle Ambient & Directional Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const cyanLight = new THREE.PointLight(0x00f0ff, 2.5, 15);
    cyanLight.position.set(-6, 3, 2);
    scene.add(cyanLight);

    const goldLight = new THREE.PointLight(0xf5b800, 2.5, 15);
    goldLight.position.set(6, -2, 2);
    scene.add(goldLight);

    // 5. Interactive Mouse Parallax & Cinematic Dolly Zoom
    let mouseX = 0;
    let mouseY = 0;
    let targetRotY = 0;
    let targetRotX = 0;

    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseX = x * 0.18;
      mouseY = y * 0.12;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 6. Animation Render Loop
    let animId;
    const startTime = performance.now();

    const animate = (currentTime) => {
      animId = requestAnimationFrame(animate);

      const elapsedSec = (currentTime - startTime) / 1000;

      // Smooth camera glide forward (Dolly Zoom: 9.5 -> 7.8 over 5s)
      const progress = Math.min(1, elapsedSec / INTRO_DURATION_SECONDS);
      camera.position.z = 9.5 - progress * 1.7;

      // Mouse smoothing
      targetRotY += (mouseX - targetRotY) * 0.05;
      targetRotX += (mouseY - targetRotX) * 0.05;

      screenMesh.rotation.y = targetRotY;
      screenMesh.rotation.x = targetRotX;
      frameMesh.rotation.y = targetRotY;
      frameMesh.rotation.x = targetRotX;

      // Orbit particles slowly in 3D
      particleField.rotation.y = elapsedSec * 0.04;
      particleField.rotation.x = elapsedSec * 0.015;

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      screenGeometry.dispose();
      screenMaterial.dispose();
      frameGeometry.dispose();
      frameMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isVisible]);

  // Track playback time (5s limit)
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const maxDuration = video.duration
      ? Math.min(INTRO_DURATION_SECONDS, video.duration)
      : INTRO_DURATION_SECONDS;

    const progress = (video.currentTime / maxDuration) * 100;
    setProgressPercent(Math.min(100, Math.max(0, progress)));

    if (video.currentTime >= maxDuration - 0.08) {
      finishIntro();
    }
  };

  const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) return;

    video
      .play()
      .then(() => setAutoplayBlocked(false))
      .catch(() => finishIntro());
  };

  if (!isVisible) return null;

  const videoSrc = heroVideo || '/gemini_generated_video_e87e998a.mp4';
  const show3D = INTRO_MODE === '3d' && isWebGLSupported();

  return (
    <div
      className={`mvr-fullscreen-intro ${isFadingOut ? 'intro-fading' : ''} ${show3D ? 'intro-3d-active' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Madurai V Ramakrishnan Website Introduction"
    >
      {/* Three.js 3D Holographic WebGL Container */}
      {show3D && <div ref={threeContainerRef} className="intro-threejs-canvas" />}

      {/* Video Element (Used directly for 2D, or as VideoTexture source for 3D) */}
      <video
        ref={videoRef}
        src={videoSrc}
        className={show3D ? 'intro-video-source-hidden' : 'intro-video-element'}
        autoPlay
        muted
        playsInline
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onEnded={finishIntro}
        onError={() => finishIntro()}
        aria-hidden="true"
      >
        <source src={videoSrc} type="video/mp4" />
        <source src="/gemini_generated_video_e87e998a.mp4" type="video/mp4" />
        <source src="/gemini_generated_video_e87e998a(1).mp4" type="video/mp4" />
      </video>

      {/* Atmospheric Contrast Layers */}
      <div className="intro-cinematic-vignette" aria-hidden="true" />
      <div className="intro-top-fade" aria-hidden="true" />
      <div className="intro-bottom-fade" aria-hidden="true" />

      {/* Minimal Authentic MVR Branding */}
      <div className="intro-branding-watermark">
        <div className="intro-brand-row">
          <span className="intro-brand-monogram">MVR</span>
          <span className="intro-brand-divider">|</span>
          <span className="intro-brand-text">Madurai V Ramakrishnan</span>
        </div>
        <span className="intro-brand-subtag">3D Cinematic Experience · Inspiring Minds</span>
      </div>

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="intro-skip-btn"
        aria-label="Skip introduction and open MVR website"
      >
        <span className="skip-text">Skip Intro</span>
        <span className="skip-arrow" aria-hidden="true">→</span>
      </button>

      {/* Autoplay Blocked Fallback Action */}
      {autoplayBlocked && (
        <div className="intro-blocked-overlay">
          <button
            type="button"
            onClick={handleManualPlay}
            className="intro-play-experience-btn"
            aria-label="Play animation intro"
          >
            <span className="play-symbol" aria-hidden="true">▶</span>
            <span>Enter 3D Experience</span>
          </button>
        </div>
      )}

      {/* Futuristic Progress Line (Bottom) */}
      <div className="intro-progress-track" aria-hidden="true">
        <div className="intro-progress-bar" style={{ width: `${progressPercent}%` }} />
      </div>
    </div>
  );
};
