import React from 'react';
import './App.css';
import './Premium.css';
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
import { Footer } from './components/Footer';
import { VoiceAssistant } from './components/VoiceAssistant/VoiceAssistant';

function App() {
  return (
    <PremiumMotion>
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

      {/* 8. Corporate Footer with Policies & Links */}
      <Footer />

      {/* 9. Floating Tamil AI Voice Assistant Widget */}
      <VoiceAssistant />
    </div>
    </PremiumMotion>
  );
}

export default App;
