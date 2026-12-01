import React, { lazy, Suspense, useRef } from 'react';
import speakerImg from '../assets/speaker-mvr-cutout.png';
import { usePremiumMotion } from './MotionContext';

const OrbitalScene = lazy(() => import('./OrbitalScene'));
const openJarvis = () => window.dispatchEvent(new CustomEvent('mvr-open-jarvis'));

export const Hero = () => {
  const { enabled } = usePremiumMotion();
  const portrait = useRef(null);

  function tilt(event) {
    if (!enabled || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    portrait.current?.style.setProperty('--tilt-x', `${((event.clientY - rect.top) / rect.height - 0.5) * -6}deg`);
    portrait.current?.style.setProperty('--tilt-y', `${((event.clientX - rect.left) / rect.width - 0.5) * 8}deg`);
  }

  function resetTilt() {
    portrait.current?.style.setProperty('--tilt-x', '0deg');
    portrait.current?.style.setProperty('--tilt-y', '0deg');
  }

  return (
    <section id="hero" className="mvr-premium-hero">
      <div className="mvr-hero-grid" aria-hidden="true" />
      <div className="container mvr-hero-layout">
        <div className="mvr-hero-copy">
          <div className="mvr-kicker">
            <span aria-hidden="true" />
            Inspire &bull; Empower &bull; Transform
          </div>

          <h1>
            Madurai V.<br />
            <em>Ramakrishnan</em>{' '}
            <span className="mvr-hero-tag-mvr">(MVR)</span>
          </h1>

          <p className="mvr-hero-roles">
            Motivational Speaker <span>|</span> Author <span>|</span> Lyricist
          </p>

          <p className="mvr-hero-description">
            Two decades of high-impact Tamil &amp; global keynotes awakening corporate leadership,
            institutional resilience, and limitless youth potential through inspiring storytelling and transformational wisdom.
          </p>

          <div className="mvr-hero-actions">
            <a className="mvr-button mvr-button-gold" href="#booking">
              Book a Session <span aria-hidden="true">&#8599;</span>
            </a>
            <a className="mvr-button mvr-button-outline" href="#about">
              Explore My Journey
            </a>
            <button className="mvr-button mvr-button-voice" type="button" onClick={openJarvis}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <rect x="9" y="3" width="6" height="12" rx="3" />
                <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" />
              </svg>
              Ask Jarvis AI
            </button>
          </div>
        </div>

        <div className="mvr-portrait-stage" onPointerMove={tilt} onPointerLeave={resetTilt}>
          <div className="mvr-portrait-ambient" aria-hidden="true" />
          <Suspense fallback={null}>
            <OrbitalScene enabled={enabled} />
          </Suspense>

          <div
            className="mvr-portrait-circle"
            ref={portrait}
            tabIndex={0}
            aria-label="Madurai V Ramakrishnan, Motivational Speaker portrait"
          >
            <div className="mvr-circle-pop-stage">
              <img
                className="mvr-circle-portrait-img"
                src={speakerImg}
                alt="Madurai V Ramakrishnan"
                fetchPriority="high"
                width="450"
                height="554"
              />
            </div>
          </div>

          <div className="mvr-portrait-caption">
            <span>TAMIL MAMANI</span>
            <strong>Madurai V. Ramakrishnan</strong>
            <small>MOTIVATIONAL SPEAKER &bull; AUTHOR &bull; LYRICIST</small>
          </div>

          <button type="button" className="mvr-jarvis-card" onClick={openJarvis}>
            <span className="mvr-jarvis-mini-orb" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>
              <small>MEET YOUR 3D VOICE COMPANION</small>
              <strong>MVR Jarvis AI <span aria-hidden="true">&#8599;</span></strong>
              <em>Tamil &bull; English &bull; Tanglish Voice Concierge</em>
            </span>
          </button>
        </div>
      </div>

      <div className="container mvr-hero-footer">
        <a href="#services"><span>01</span> Speaking &amp; workshops <i aria-hidden="true">&#8599;</i></a>
        <a href="#bookstore"><span>02</span> Books &amp; perspectives <i aria-hidden="true">&#8599;</i></a>
        <a href="#availability"><span>03</span> Check live availability <i aria-hidden="true">&#8599;</i></a>
        <a className="mvr-scroll-link" href="#achievements">SCROLL TO EXPLORE <span aria-hidden="true">&#8595;</span></a>
      </div>
    </section>
  );
};

export default Hero;
