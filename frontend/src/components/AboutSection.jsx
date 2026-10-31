
import React from 'react';
import { IconSparkle, IconCheck } from './Icons';
import speakerPodiumImg from '../assets/speaker-podium.jpg';

export const AboutSection = () => {
  const pillars = [
    {
      title: 'Multilingual Impact (Tamil & English)',
      desc: 'Seamlessly weaving inspirational storytelling in authentic தமிழ் (Tamil) and English to bridge cultural and generational divides.'
    },
    {
      title: 'Actionable Behavioral Frameworks',
      desc: 'Moving beyond fleeting motivation into actionable workplace habits, leadership clarity, and sustained personal resilience.'
    },
    {
      title: 'Tailored Corporate & Youth Programs',
      desc: 'From Fortune 500 boardrooms and high-stakes executive retreats to university auditoriums with thousands of aspiring minds.'
    }
  ];

  return (
    <section id="about" className="about-section">
      <div className="container">
        <div className="about-grid">
          {/* Left Column: Brand Story & Mission */}
          <div className="about-story-col">
            <span className="section-tag">About InspireUp</span>
            <h2 className="section-title">Catalyzing Purpose, Mindset &amp; Peak Performance</h2>
            <p className="about-lead">
              InspireUp is a premier motivational speaking and leadership empowerment platform dedicated to igniting human excellence.
            </p>
            <p className="about-text">
              We believe that motivation is most powerful when combined with actionable strategies. Every address, corporate workshop, and youth session is meticulously crafted to inspire self-belief, dismantle limiting beliefs, and instill fearless leadership.
            </p>

            <div className="about-pillars-list">
              {pillars.map((pillar, idx) => (
                <div key={idx} className="about-pillar-item">
                  <div className="pillar-icon-badge">
                    <IconCheck size={16} />
                  </div>
                  <div className="pillar-text-content">
                    <h4 className="pillar-title">{pillar.title}</h4>
                    <p className="pillar-desc">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="about-cta-row">
              <a href="#booking" className="btn btn-primary">
                Book a Speaking Session
              </a>
              <a href="#services" className="btn btn-navy">
                Explore Programs
              </a>
            </div>
          </div>

          {/* Right Column: Speaker Stage Photo */}
          <div className="about-card-col">
            <div className="about-photo-card">
              <img
                src={speakerPodiumImg}
                alt="Madurai V Ramakrishnan delivering an inspiring address at the podium"
                className="about-speaker-podium-img"
              />
              <div className="about-photo-overlay">
                <span className="about-photo-badge">
                  <IconSparkle size={14} />
                  <span>Madurai V Ramakrishnan</span>
                </span>
                <span className="about-photo-subbadge">Live Stage Conviction</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
