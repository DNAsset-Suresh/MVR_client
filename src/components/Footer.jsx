import React from 'react';


export const Footer = () => {
  return (
    <footer className="inspire-footer">
      <div className="container">
        <div className="footer-top-grid">
          {/* Brand Info Column */}
          <div className="footer-brand-col">
            <a href="#hero" className="footer-brand mvr-brand" aria-label="Madurai V Ramakrishnan (MVR) - Home">
              <div className="brand-logo-mvr">
                <span className="brand-mvr-acronym">MVR</span>
                <span className="brand-mvr-divider" aria-hidden="true" />
                <div className="brand-mvr-details">
                  <span className="brand-mvr-first">MADURAI V</span>
                  <span className="brand-mvr-last">RAMAKRISHNAN</span>
                </div>
              </div>
            </a>
            <p className="footer-tagline">
              Empowering organizations, youth assemblies, and global summits with world-class motivational speeches and transformative leadership experiences.
            </p>
            <div className="footer-languages">
              <span>Bilingual Speeches:</span>
              <span className="lang-tag">தமிழ் (Tamil)</span>
              <span className="lang-tag">English</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-links-list">
              <li><a href="#hero">Home</a></li>
              <li><a href="#bookstore" className="footer-bookstore-link">📚 Book Purchase</a></li>
              <li><a href="#booking">Book Your Session</a></li>
              <li><a href="#availability">Speaking Calendar</a></li>
              <li><a href="#services">Speaking Services</a></li>
              <li><a href="#media">Media Highlights</a></li>
              <li><a href="#events">Upcoming Events</a></li>
              <li><a href="#about">About Speaker</a></li>
              <li><a href="#contact">Contact Desk</a></li>
            </ul>
          </div>

          {/* Services Column */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">Programs</h4>
            <ul className="footer-links-list">
              <li><a href="#services">Corporate Workshops</a></li>
              <li><a href="#services">Youth Motivation</a></li>
              <li><a href="#services">Team Building</a></li>
              <li><a href="#services">Executive Retreats</a></li>
              <li><a href="#services">University Convocations</a></li>
              <li><a href="#booking">Custom Speeches</a></li>
            </ul>
          </div>

          {/* Contact & Policy Column */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">Direct Contact</h4>
            <p className="footer-contact-item">
              <strong>Email:</strong> <a href="mailto:eethalentertainers@gmail.com" style={{ color: 'inherit', textDecoration: 'none' }}>eethalentertainers@gmail.com</a>
            </p>
            <p className="footer-contact-item">
              <strong>Booking Desk:</strong> <a href="tel:+919751815145" style={{ color: 'inherit', textDecoration: 'none' }}>+91 9751815145</a>
            </p>
            <p className="footer-contact-item">
              <strong>Location:</strong> Chennai &amp; Madurai
            </p>
            <div className="footer-policy-links">
              <a href="#contact">Terms &amp; Policies</a>
              <span>•</span>
              <a href="#contact">Privacy Notice</a>
              <span>•</span>
              <a href="#contact">FAQ</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <p className="copyright-text">
            &copy; 2026 InspireUp. All rights reserved. Designed for world-class leadership delivery.
          </p>
          <div className="footer-disclaimer-subtle">
            All impact figures and event dates shown on this interface reflect design mockup references. Real availability verified upon official confirmation.
          </div>
        </div>
      </div>
    </footer>
  );
};
