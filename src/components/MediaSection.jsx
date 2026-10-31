import React, { useState } from 'react';
import { 
  IconSparkle, 
  IconPlay, 
  IconVideo, 
  IconExternalLink, 
  IconClose,
  IconClock
} from './Icons';
import speakerMvrImg from '../assets/speaker-mvr.jpg';

export const MediaSection = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [activeVideoModal, setActiveVideoModal] = useState(null);

  // Speech Video Highlights
  const videoReels = [
    {
      id: 'fearless-leadership',
      title: 'Unlocking Fearless Leadership in High-Stakes Environments',
      event: 'National Leadership Conclave — Mumbai',
      duration: '14:20 min',
      badge: 'Executive Address',
      views: '142K+ Views',
      language: 'Tamil & English',
      description: 'A transformative address breaking down psychological safety, radical ownership, and decision-making under crisis for enterprise executives.',
      thumbnailGradient: 'linear-gradient(135deg, #0d1f4d 0%, #1a3375 50%, #0a1128 100%)',
      previewQuote: '“True leadership isn’t avoiding pressure; it’s anchoring your team when everything is in flux.”'
    },
    {
      id: 'youth-ambition',
      title: 'Igniting Youth Ambition: Transforming Fear into Fuel',
      event: 'State Youth Empowerment Summit — Chennai',
      duration: '18:45 min',
      badge: 'Youth & University',
      views: '380K+ Views',
      language: 'தமிழ் (Tamil)',
      description: 'An electrifying address to over 8,000 university students on conquering career anxiety, overcoming failure, and building unwavering self-belief.',
      thumbnailGradient: 'linear-gradient(135deg, #2b1640 0%, #4a2175 50%, #0a1128 100%)',
      previewQuote: '“தோல்வி என்பது முடிவு அல்ல, அது உங்கள் வெற்றியின் புதிய தொடக்கப் புள்ளி.”'
    },
    {
      id: 'antifragile-teams',
      title: 'Building Antifragile Executive Teams in Times of Disruption',
      event: 'CXO Leadership Summit — Bengaluru',
      duration: '22:15 min',
      badge: 'Corporate Masterclass',
      views: '95K+ Views',
      language: 'English',
      description: 'Strategic frameworks on high-trust team dynamics, visionary alignment, and turning organizational ambiguity into competitive resilience.',
      thumbnailGradient: 'linear-gradient(135deg, #072a38 0%, #0f4b5f 50%, #0a1128 100%)',
      previewQuote: '“Teams don’t break under challenges; they break when shared purpose is lost.”'
    },
    {
      id: 'architecture-of-purpose',
      title: 'The Architecture of Purpose: Finding Clarity in Chaos',
      event: 'Global Tamil Leaders Forum — Singapore Live Broadcast',
      duration: '16:30 min',
      badge: 'Global Forum',
      views: '225K+ Views',
      language: 'Bilingual Address',
      description: 'Exploring character ethics, lifelong mental discipline, and how purpose elevates everyday human performance to extraordinary heights.',
      thumbnailGradient: 'linear-gradient(135deg, #38240a 0%, #664112 50%, #0a1128 100%)',
      previewQuote: '“Purpose is not discovered by chance. It is engineered with conscious daily choices.”'
    }
  ];

  // Press & Publications
  const pressFeatures = [
    {
      id: 'hindu-feature',
      publisher: 'The Hindu',
      date: 'September 2026',
      badge: 'Editorial Interview',
      title: 'Madurai V Ramakrishnan on Bridging Generational Divides Through Multilingual Speeches',
      summary: 'An in-depth conversation exploring how authentic bilingual storytelling in Tamil and English resonates deeply with modern youth and seasoned corporate boards alike.',
      linkText: 'Read Full Coverage'
    },
    {
      id: 'forbes-feature',
      publisher: 'Forbes India',
      date: 'July 2026',
      badge: 'Leadership Column',
      title: 'Why Fearless Culture is the Missing Metric in Corporate Boardrooms',
      summary: 'Speaker Madurai V Ramakrishnan shares how organizations can dismantle micro-management and foster psychologically safe environments that unlock innovation.',
      linkText: 'Explore Column'
    },
    {
      id: 'business-standard',
      publisher: 'Business Standard',
      date: 'May 2026',
      badge: 'Youth & Education',
      title: 'Youth Mindset Mastery: 1.2 Million Students Empowered Across India',
      summary: 'A special feature highlighting MVR’s nationwide university tour focused on resilience, career courage, and mental wellbeing in the AI era.',
      linkText: 'View Article'
    },
    {
      id: 'television-broadcast',
      publisher: 'Sun News / Regional TV',
      date: 'March 2026',
      badge: 'Prime-Time Broadcast',
      title: 'Special Broadcast: The Power of Purpose and Discipline in Modern Leadership',
      summary: 'A prime-time televised interview discussing behavioral habits, overcoming adversity, and cultivating high-impact leadership in Tamil Nadu.',
      linkText: 'Watch Interview Clip'
    }
  ];

  return (
    <section id="media" className="media-section" aria-label="Media & Press Gallery">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <span className="section-tag">
            <IconSparkle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
            Media &amp; Press Gallery
          </span>
          <h2 className="section-title">Media Highlights &amp; Press Features</h2>
          <p className="section-subtitle">
            Experience the energy, conviction, and transformative resonance of Madurai V Ramakrishnan through video reels, broadcast interviews, and official press assets.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="media-filter-tabs" role="tablist" aria-label="Media Categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            className={`media-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Media
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reels'}
            className={`media-tab-btn ${activeTab === 'reels' ? 'active' : ''}`}
            onClick={() => setActiveTab('reels')}
          >
            <IconVideo size={16} />
            <span>Video Reels ({videoReels.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'press'}
            className={`media-tab-btn ${activeTab === 'press' ? 'active' : ''}`}
            onClick={() => setActiveTab('press')}
          >
            <IconExternalLink size={16} />
            <span>Press &amp; Interviews ({pressFeatures.length})</span>
          </button>
        </div>

        {/* 1. FEATURED REELS SECTION */}
        {(activeTab === 'all' || activeTab === 'reels') && (
          <div className="media-block">
            <div className="media-block-header">
              <div className="media-block-title-wrap">
                <span className="media-block-badge">
                  <IconVideo size={14} /> Video Reels
                </span>
                <h3 className="media-block-title">Featured Speech Highlights &amp; Stage Energy</h3>
              </div>
              <span className="media-block-count">Bilingual Tamil &amp; English Speeches</span>
            </div>

            <div className="media-reels-grid">
              {videoReels.map((reel) => (
                <div key={reel.id} className="media-reel-card">
                  {/* Thumbnail / Visual Backdrop */}
                  <div
                    className="media-reel-poster"
                    style={{ background: reel.thumbnailGradient }}
                    onClick={() => setActiveVideoModal(reel)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setActiveVideoModal(reel);
                      }
                    }}
                    aria-label={`Play highlight reel: ${reel.title}`}
                  >
                    <div className="reel-poster-overlay">
                      <div className="reel-play-btn-pulse">
                        <div className="reel-play-icon-wrap">
                          <IconPlay size={22} className="play-triangle" />
                        </div>
                      </div>
                      <div className="reel-poster-quote">
                        <p>{reel.previewQuote}</p>
                      </div>
                    </div>

                    <div className="reel-top-badges">
                      <span className="reel-badge-tag">{reel.badge}</span>
                      <span className="reel-duration-tag">
                        <IconClock size={12} style={{ display: 'inline', marginRight: 4 }} />
                        {reel.duration}
                      </span>
                    </div>

                    <div className="reel-bottom-bar">
                      <span className="reel-language-tag">{reel.language}</span>
                      <span className="reel-views-tag">{reel.views}</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="media-reel-body">
                    <span className="media-reel-event">{reel.event}</span>
                    <h4 className="media-reel-heading">{reel.title}</h4>
                    <p className="media-reel-desc">{reel.description}</p>
                    <div className="media-reel-footer">
                      <button
                        type="button"
                        className="btn-reel-play-action"
                        onClick={() => setActiveVideoModal(reel)}
                      >
                        <IconPlay size={15} />
                        <span>Watch Highlight Reel</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. PRESS & ARTICLES SECTION */}
        {(activeTab === 'all' || activeTab === 'press') && (
          <div className="media-block">
            <div className="media-block-header">
              <div className="media-block-title-wrap">
                <span className="media-block-badge">
                  <IconExternalLink size={14} /> National Press
                </span>
                <h3 className="media-block-title">Publications, Editorials &amp; Media Interviews</h3>
              </div>
              <span className="media-block-count">Recognized Nationally &amp; Globally</span>
            </div>

            <div className="media-press-grid">
              {pressFeatures.map((item) => (
                <div key={item.id} className="media-press-card">
                  <div className="press-card-header">
                    <span className="press-publisher">{item.publisher}</span>
                    <div className="press-meta">
                      <span className="press-badge">{item.badge}</span>
                      <span className="press-date">{item.date}</span>
                    </div>
                  </div>

                  <h4 className="press-title">{item.title}</h4>
                  <p className="press-summary">{item.summary}</p>

                  <div className="press-card-action">
                    <a
                      href="#contact"
                      className="press-link"
                      onClick={() => {
                        // Smooth navigation to contact or media inquiry
                      }}
                    >
                      <span>Request Press Clip &amp; Transcript</span>
                      <IconExternalLink size={14} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Media & Press Inquiries Banner */}
        <div className="media-inquiry-banner">
          <div className="media-inquiry-content">
            <span className="inquiry-tag">Press &amp; Broadcast Inquiries</span>
            <h3 className="inquiry-heading">Looking to Feature Madurai V Ramakrishnan on Your Platform?</h3>
            <p className="inquiry-lead">
              Our media desk welcomes interview requests, podcast appearances, panel invitations, and press quotes on leadership, youth mindset, and corporate resilience.
            </p>
          </div>
          <div className="media-inquiry-actions">
            <a href="#contact" className="btn btn-primary inquiry-cta-btn">
              Contact Media Desk
            </a>
            <a href="#booking" className="btn btn-navy inquiry-secondary-btn">
              Book a Speaking Date
            </a>
          </div>
        </div>
      </div>

      {/* Video Modal Preview */}
      {activeVideoModal && (
        <div
          className="media-modal-backdrop"
          onClick={() => setActiveVideoModal(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeVideoModal.title}
        >
          <div
            className="media-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="media-modal-close"
              onClick={() => setActiveVideoModal(null)}
              aria-label="Close video preview"
            >
              <IconClose size={20} />
            </button>

            <div className="modal-video-stage">
              <div
                className="modal-video-backdrop"
                style={{ background: activeVideoModal.thumbnailGradient }}
              >
                <div className="modal-stage-lighting" />
                <div className="modal-stage-content">
                  <div className="modal-speaker-avatar-wrap">
                    <img
                      src={speakerMvrImg}
                      alt="Madurai V Ramakrishnan"
                      className="modal-speaker-avatar"
                    />
                  </div>
                  <div className="modal-stage-play-badge">
                    <IconPlay size={28} />
                  </div>
                  <h3 className="modal-video-title">{activeVideoModal.title}</h3>
                  <p className="modal-video-quote">{activeVideoModal.previewQuote}</p>
                  <span className="modal-video-event-tag">
                    {activeVideoModal.event} • {activeVideoModal.duration}
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-video-details">
              <div className="modal-details-header">
                <div>
                  <span className="modal-badge">{activeVideoModal.badge}</span>
                  <h4 className="modal-event-name">{activeVideoModal.event}</h4>
                </div>
                <div className="modal-stats">
                  <span className="modal-stat-pill">{activeVideoModal.language}</span>
                  <span className="modal-stat-pill">{activeVideoModal.views}</span>
                </div>
              </div>
              <p className="modal-video-desc">{activeVideoModal.description}</p>
              <div className="modal-actions-bar">
                <a
                  href="#contact"
                  className="btn btn-primary"
                  onClick={() => setActiveVideoModal(null)}
                >
                  Invite MVR to Deliver This Speech
                </a>
                <button
                  type="button"
                  className="btn btn-navy"
                  onClick={() => setActiveVideoModal(null)}
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </section>
  );
};
