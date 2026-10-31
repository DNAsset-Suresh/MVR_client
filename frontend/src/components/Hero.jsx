import React, { lazy, Suspense, useRef } from 'react';
import speakerImg from '../assets/speaker-mvr.jpg';
import { usePremiumMotion } from './PremiumMotion';

const OrbitalScene = lazy(() => import('./OrbitalScene'));
const openJarvis = () => window.dispatchEvent(new CustomEvent('mvr-open-jarvis'));

export const Hero = () => {
  const { enabled } = usePremiumMotion();
  const portrait = useRef(null);
  function tilt(event) {
    if (!enabled || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    portrait.current?.style.setProperty('--tilt-x', `${((event.clientY - rect.top) / rect.height - 0.5) * -5}deg`);
    portrait.current?.style.setProperty('--tilt-y', `${((event.clientX - rect.left) / rect.width - 0.5) * 7}deg`);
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
          <div className="mvr-kicker"><span /> A VOICE. A VISION. A NEW PERSPECTIVE.</div>
          <h1>Inspiring minds.<br />Opening up<br /><em>possibility.</em></h1>
          <p className="mvr-hero-description">Ideas that move you. Conversations that stay with you.<br className="mvr-desktop-break" /> Discover the world of Madurai V Ramakrishnan.</p>
          <div className="mvr-hero-actions">
            <a className="mvr-button mvr-button-gold" href="#booking">Invite MVR to speak <span aria-hidden="true">↗</span></a>
            <button className="mvr-button mvr-button-outline" type="button" onClick={openJarvis}>
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" /></svg>
              Talk to Jarvis
            </button>
          </div>
          <div className="mvr-hero-language"><span className="mvr-language-line" /> YOUR CONVERSATION. YOUR LANGUAGE.<span>தமிழ் <i>/</i> English</span></div>
          <a href="#about" className="mvr-story-link">Meet the voice behind the vision <span aria-hidden="true">↗</span></a>
        </div>
        <div className="mvr-portrait-stage" onPointerMove={tilt} onPointerLeave={resetTilt}>
          <div className="mvr-orbit-fallback" aria-hidden="true" />
          <Suspense fallback={null}><OrbitalScene enabled={enabled} /></Suspense>
          <div className="mvr-stage-index" aria-hidden="true">MVR / PERSPECTIVES IN MOTION</div>
          <div className="mvr-portrait-card" ref={portrait}>
            <div className="mvr-photo-wrap"><img src={speakerImg} alt="Madurai V Ramakrishnan" fetchPriority="high" width="900" height="900" /></div>
            <div className="mvr-portrait-caption"><span>MADURAI V</span><strong>Ramakrishnan.</strong><small>MOTIVATIONAL SPEAKER</small></div>
            <span className="mvr-portrait-corner" aria-hidden="true">↗</span>
          </div>
          <div className="mvr-floating-note"><span className="mvr-note-mark" aria-hidden="true">“</span><span>Inspire.<br />Empower.<br /><strong>Transform.</strong></span></div>
          <button type="button" className="mvr-jarvis-card" onClick={openJarvis}>
            <span className="mvr-jarvis-mini-orb" aria-hidden="true"><i /><i /><i /></span>
            <span><small>MEET YOUR VOICE COMPANION</small><strong>MVR Jarvis <span aria-hidden="true">↗</span></strong><em>Ask. Explore. Start a conversation.</em></span>
          </button>
        </div>
      </div>
      <div className="container mvr-hero-footer">
        <a href="#services"><span>01</span> Speaking & workshops <i aria-hidden="true">↗</i></a>
        <a href="#bookstore"><span>02</span> Books & perspectives <i aria-hidden="true">↗</i></a>
        <a href="#availability"><span>03</span> Plan your event <i aria-hidden="true">↗</i></a>
        <a className="mvr-scroll-link" href="#achievements">SCROLL TO EXPLORE <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  );
};

export default Hero;
