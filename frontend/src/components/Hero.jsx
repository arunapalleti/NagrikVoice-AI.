import React from "react";
import {
  Mic,
  ArrowRight,
  ShieldCheck,
  Languages,
  Headphones
} from "lucide-react";
import "./Hero.css";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">

        <div className="hero-badge">
          <ShieldCheck size={16} />
          Technology for Every Citizen
        </div>

        <h1>
          Your Voice Can <br />
          <span>Change Your City.</span>
        </h1>

        <p className="hero-description">
          Report public problems, access civic services and make
          your community better. Simply speak in your own language.
        </p>

        <div className="hero-buttons">
          <a href="#voice" className="primary-btn">
            <Mic size={19} />
            Speak Your Complaint
          </a>

          <a href="#how-it-works" className="secondary-btn">
            How It Works <ArrowRight size={17} />
          </a>
        </div>

        <div className="hero-features">
          <div>
            <Languages size={19} />
            <span>Multilingual Support</span>
          </div>

          <div>
            <Headphones size={19} />
            <span>Voice First Experience</span>
          </div>
        </div>
      </div>

      <div className="hero-visual">
        <div className="voice-card">
          <div className="voice-card-top">
            <div className="online-dot"></div>
            <span>VOICE ASSISTANT</span>
            <span className="live-label">READY</span>
          </div>

          <div className="mic-circle">
            <Mic size={46} />
          </div>

          <h3>Speak. We're Listening.</h3>

          <p>
            Your voice matters. Tell us about a civic issue
            in your neighbourhood.
          </p>

          <div className="voice-language">
            <Languages size={17} />
            Telugu &nbsp; Hindi &nbsp; English
          </div>

          <div className="voice-wave">
            {[20, 35, 48, 28, 55, 38, 22, 43, 30, 50, 25, 40].map(
              (height, index) => (
                <span key={index} style={{ height: `${height}px` }}></span>
              )
            )}
          </div>
        </div>

        <div className="floating-tag">
          <ShieldCheck size={18} />
          Your Voice Matters
        </div>
      </div>
    </section>
  );
}

export default Hero;