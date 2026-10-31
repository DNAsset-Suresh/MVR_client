import React, { useState, useRef, useEffect, useCallback } from 'react';
import heroVideo from '../assets/gemini_generated_video_e87e998a.mp4';
import cosmicStageImg from '../assets/cosmic-mic-stage.jpg';
import './HeroVideoBackground.css';

export const HeroVideoBackground = () => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // Prefer imported asset from Vite pipeline, fallback to public folder paths
  const videoSrc = heroVideo || '/gemini_generated_video_e87e998a.mp4';

  // 1. Listen for changes in prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => {
      setPrefersReducedMotion(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  // 2. Autoplay & inline playback enforcement with instant user gesture recovery
  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion) return;

    // Strict browser autoplay policy requirements
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('loop', '');

    const startPlayback = () => {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          })
          .catch((err) => {
            console.warn('[MVR Video] Autoplay requires user interaction:', err);
            setAutoplayBlocked(true);
            setIsPlaying(false);
          });
      }
    };

    // Attempt playback immediately
    startPlayback();

    // Fallback: If autoplay was prevented by browser policy, start on first user tap/click
    const handleFirstUserInteraction = () => {
      if (video && video.paused) {
        video
          .play()
          .then(() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          })
          .catch(() => {});
      }
    };

    window.addEventListener('click', handleFirstUserInteraction, { once: true, passive: true });
    window.addEventListener('touchstart', handleFirstUserInteraction, { once: true, passive: true });
    window.addEventListener('scroll', handleFirstUserInteraction, { once: true, passive: true });

    return () => {
      window.removeEventListener('click', handleFirstUserInteraction);
      window.removeEventListener('touchstart', handleFirstUserInteraction);
      window.removeEventListener('scroll', handleFirstUserInteraction);
    };
  }, [prefersReducedMotion, videoSrc]);

  // 3. Smooth loop handler
  const handleEnded = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      video.play().catch(() => {});
    }
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video
        .play()
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch((err) => {
          console.error('[MVR Video] Manual play request failed:', err);
        });
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  return (
    <div className="hero-video-background-wrapper" aria-hidden="false">
      {/* 1. Static Fallback Backdrop (Only shown when reduced-motion is requested or if video fails) */}
      {(prefersReducedMotion || videoError) && (
        <div
          className="hero-video-static-poster"
          style={{ backgroundImage: `url(${cosmicStageImg})` }}
          aria-hidden="true"
        />
      )}

      {/* 2. Official Uploaded Animation Background Video */}
      {!prefersReducedMotion && !videoError && (
        <video
          ref={videoRef}
          src={videoSrc}
          className="hero-background-video-element"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={cosmicStageImg}
          onEnded={handleEnded}
          onPlaying={() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          }}
          onPause={() => setIsPlaying(false)}
          onError={(e) => {
            console.error('[MVR Video] Error loading background animation video:', e);
            setVideoError(true);
          }}
          aria-label="Madurai V Ramakrishnan Motivational Animation"
        >
          {/* Secondary fallback sources */}
          <source src={videoSrc} type="video/mp4" />
          <source src="/gemini_generated_video_e87e998a.mp4" type="video/mp4" />
          <source src="/gemini_generated_video_e87e998a(1).mp4" type="video/mp4" />
        </video>
      )}

      {/* 3. Multi-Stop Cinematic Contrast Gradients & Dark Vignette */}
      <div className="hero-video-gradient-overlay" aria-hidden="true" />
      <div className="hero-video-edge-vignette" aria-hidden="true" />

      {/* 4. Subtle Ambient Cosmic Glow Accents */}
      <div className="hero-video-glow glow-accent-left" aria-hidden="true" />
      <div className="hero-video-glow glow-accent-right" aria-hidden="true" />

      {/* 5. Video Control Pill & Accessibility Controls */}
      <div className="hero-video-controls-bar">
        <button
          type="button"
          onClick={togglePlay}
          className="hero-video-control-pill"
          aria-label={isPlaying ? 'Pause background animation' : 'Play background animation'}
          title={isPlaying ? 'Pause background animation' : 'Play background animation'}
        >
          <span className="control-icon" aria-hidden="true">
            {isPlaying ? '⏸' : '▶'}
          </span>
          <span className="control-label">
            {autoplayBlocked
              ? 'Play Animation'
              : prefersReducedMotion
              ? 'Reduced Motion Active (Static)'
              : isPlaying
              ? 'Animation Live'
              : 'Paused'}
          </span>
          {isPlaying && <span className="control-beacon-dot" aria-hidden="true" />}
        </button>

        {isPlaying && (
          <button
            type="button"
            onClick={toggleMute}
            className="hero-video-sound-pill"
            aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
            title={isMuted ? 'Unmute video audio' : 'Mute video audio'}
          >
            <span aria-hidden="true">{isMuted ? '🔇' : '🔊'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
