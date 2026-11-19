
import React from 'react';
import { IconSparkle } from './Icons';
import speakerPodiumImg from '../assets/speaker-podium.jpg';

export const AboutSection = () => {
  return (
    <section id="about" className="about-section">
      <div className="container">
        <div className="about-grid">
          {/* Left Column: Brand Story & Mission */}
          <div className="about-story-col">
            <span className="section-tag">About MVR · சுயவிவரம்</span>
            <h2 className="section-title">
              "தமிழ் மாமணி" - மதுரை வெ. இராமகிருஷ்ணன்
              <span className="about-degrees-pill">MCA MBA MA</span>
            </h2>

            <div className="about-roles-row">
              <span className="about-role-pill">தன்னம்பிக்கை பேச்சாளர்</span>
              <span className="about-role-pill">வாழ்வியல் ஆலோசகர்</span>
              <span className="about-role-pill">பாடலாசிரியர்</span>
              <span className="about-role-pill">கவிஞர் மற்றும் எழுத்தாளர்</span>
            </div>

            <p className="about-lead">
              காத்திருங்கள் காதலிப்போம், ஒரு நிமிடக்கதை, கதைப்போமா, ஒரு நிமிட கவிதை, விழுமுன் எழுமின் போன்ற ஐந்து புத்தகத்தை வெளியிட்டுள்ளார்.
            </p>

            <p className="about-text">
              ஒரு நிமிடக் கதை மூலமாக சமூக வலைதளங்களில் மக்களின் மனதை கவர்ந்தவர். இவரது காணொளிகள் தான் பலரது வாட்ஸ் அப் ஸ்டேட்டஸ் ஆக இருக்கிறது.
            </p>

            <p className="about-text">
              விஜய் டிவி கலக்கப்போவது யாரு, சன் டிவி அசத்தப்போவது யாரு, கலைஞர் டிவியில் அறம் பொருள் அறிவு நிகழ்வுகளில் நகைச்சுவை பேச்சாளராகவும் தன்னம்பிக்கை பேச்சாளராகவும் பங்கேற்று தற்போது சன் டிவி குழுமத்தில் இந்த நாள் இனிய நாள் என்ற நிகழ்வை நடத்தி வருகிறார்.
            </p>

            <p className="about-text">
              தமிழ் இளவல், தமிழ் நதி, இளைய பாரதி, தமிழ் கற்பகத்தரு, 60 நொடி அரசன் போன்ற பட்டங்களை பெற்று 20 வருடமாய் தமிழ் மேடைகளில் பயணித்து வருகிறார்.
            </p>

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
                alt="தமிழ் மாமணி மதுரை வெ. இராமகிருஷ்ணன் மேடை உரை"
                className="about-speaker-podium-img"
              />
              <div className="about-photo-overlay">
                <span className="about-photo-badge">
                  <IconSparkle size={14} />
                  <span>"தமிழ் மாமணி" மதுரை வெ. இராமகிருஷ்ணன்</span>
                </span>
                <span className="about-photo-subbadge">20 வருட மேடைப் பயணம்</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
