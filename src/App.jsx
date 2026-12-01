import React, { lazy, Suspense, useState } from 'react';
import './App.css';
import { PremiumMotion } from './components/PremiumMotion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Achievements } from './components/Achievements';
import { Services } from './components/Services';
import { BookstoreSection } from './components/Bookstore/BookstoreSection';
import { UpcomingEvents } from './components/UpcomingEvents';
import { AvailabilitySection } from './components/AvailabilitySection';
import { BookingSection } from './components/BookingSection';
import { MediaSection } from './components/MediaSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { VoiceAssistant } from './components/VoiceAssistant/VoiceAssistant';
import './Premium.css';

const CinematicIntro = lazy(() => import('./components/CinematicIntro'));
const CURRENT_YEAR = new Date().getFullYear();

function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <PremiumMotion>
      {showIntro && (
        <Suspense fallback={<div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#030816' }} aria-hidden="true" />}>
          <CinematicIntro onComplete={() => setShowIntro(false)} />
        </Suspense>
      )}
      <div className="inspire-app premium-site">
      {/* 1. Header & Navigation with Mobile Drawer */}
      <Navbar />

      <main>
        {/* 2. Hero Section with Stage Lighting & Speaker Visual */}
        <Hero />

        {/* 3. Achievements: Impact & Milestones with Animated Counters */}
        <Achievements />

        {/* 4. Tailored Speaking Services with Interactive Learn More */}
        <Services />

        {/* 5. Book Purchase – Online: Dedicated E-Commerce Store & Verified Checkout */}
        <BookstoreSection />

        {/* 6. Upcoming Events: Join Us Live */}
        <UpcomingEvents />

        {/* 7. Availability: Calendar & Slot Preview */}
        <AvailabilitySection />

        {/* 7. Booking: Interactive Verified Request Form */}
        <BookingSection />

        {/* 8. Media: Video Reels, Press Features & Press Kit */}
        <MediaSection />

        {/* 9. About: Speaker Story, Mission & Pillars */}
        <AboutSection />

        {/* 10. Contact: Direct Inquiries & Validated Contact Form */}
        <ContactSection />
      </main>

      {/* 11. White & Gold Luxury Footer */}
      <footer className="mvr-luxury-footer">
        <div className="container mvr-footer-inner">
          <div className="mvr-footer-brand">
            <div className="mvr-footer-logo">
              <span className="mvr-footer-acronym">MVR</span>
              <div>
                <strong>Madurai V. Ramakrishnan</strong>
                <small>Motivational Speaker &bull; Author &bull; Lyricist</small>
              </div>
            </div>
            <p className="mvr-footer-creed">Inspire &bull; Empower &bull; Transform</p>
          </div>

          <div className="mvr-footer-links">
            <h4>Navigation</h4>
            <nav aria-label="Footer Navigation">
              <a href="#hero">Home</a>
              <a href="#about">About</a>
              <a href="#services">Services</a>
              <a href="#bookstore">Books</a>
              <a href="#events">Events</a>
              <a href="#availability">Availability</a>
              <a href="#booking">Booking</a>
              <a href="#media">Media</a>
              <a href="#contact">Contact</a>
            </nav>
          </div>

          <div className="mvr-footer-contact">
            <h4>Coordination Desk</h4>
            <a href="mailto:eethalentertainers@gmail.com">eethalentertainers@gmail.com</a>
            <a href="tel:+919751815145">+91 9751815145</a>
            <span>Chennai &amp; Madurai, Tamil Nadu</span>
          </div>
        </div>
        <div className="container mvr-footer-bottom">
          <span>&copy; {CURRENT_YEAR} Madurai V. Ramakrishnan (MVR). All rights reserved.</span>
          <span>Official InspireUp Speaking &amp; Bookstore Platform</span>
        </div>
      </footer>

      {/* 12. Floating 3D Golden AI Voice Assistant Widget */}
      <VoiceAssistant />
    </div>
    </PremiumMotion>
  );
}

export default App;
