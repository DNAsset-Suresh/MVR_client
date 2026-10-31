import React, { useState, useEffect, useRef } from 'react';
import { IconMicrophone, IconUsers, IconGlobe, IconTestimonial } from './Icons';

// Helper hook for smooth number count-up animation
const useCountUp = (end, duration = 1800, start = false) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;

    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease-out cubic formula
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeProgress * end));

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [end, duration, start]);

  return count;
};

const StatCard = ({ icon: Icon, number, suffix, label, sublabel, colorClass, isVisible }) => {
  const animatedNumber = useCountUp(number, 1800, isVisible);

  return (
    <div className={`stat-card ${colorClass}`}>
      <div className="stat-icon-bubble">
        <Icon size={28} />
      </div>
      <div className="stat-body">
        <div className="stat-number">
          {animatedNumber.toLocaleString()}
          <span className="stat-suffix">{suffix}</span>
        </div>
        <div className="stat-label">{label}</div>
        <div className="stat-sublabel">{sublabel}</div>
      </div>
    </div>
  );
};

export const Achievements = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.25 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const stats = [
    {
      icon: IconMicrophone,
      number: 15,
      suffix: '+',
      label: 'Speakers',
      sublabel: 'Events Hosted',
      colorClass: 'card-coral'
    },
    {
      icon: IconUsers,
      number: 10000,
      suffix: '+',
      label: 'Attendees',
      sublabel: 'Lives Changed',
      colorClass: 'card-blue'
    },
    {
      icon: IconGlobe,
      number: 50,
      suffix: '+',
      label: 'Global Reach',
      sublabel: 'Inspiring Speeches',
      colorClass: 'card-teal'
    },
    {
      icon: IconTestimonial,
      number: 2500,
      suffix: '+',
      label: 'Testimonials',
      sublabel: 'Positive Feedback',
      colorClass: 'card-amber'
    }
  ];

  return (
    <section id="achievements" className="achievements-section" ref={sectionRef}>
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Achievements Section</span>
          <h2 className="section-title">Our Impact &amp; Milestones</h2>
          <p className="section-subtitle">
            Delivering high-voltage addresses and leadership breakthroughs across industries, institutions, and international conferences.
          </p>
        </div>

        {/* 4 Responsive Cards Matching Reference Mockup */}
        <div className="stats-grid">
          {stats.map((stat, idx) => (
            <StatCard key={idx} {...stat} isVisible={isVisible} />
          ))}
        </div>

        {/* Transparent Demo Data Badge (as requested in spec) */}
        <div className="demo-notice-banner">
          <span className="demo-badge">Demo Reference Metrics</span>
          <span className="demo-text">Impact figures reflect initial mockup metrics awaiting official audit verification.</span>
        </div>
      </div>
    </section>
  );
};
