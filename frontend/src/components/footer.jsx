import React from "react";
import {
  Mic,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight
} from "lucide-react";

import "./footer.css";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        {/* BRAND */}

        <div className="footer-brand">
          <div className="footer-logo">
            <div className="footer-logo-icon">
              <Mic size={25} />
            </div>

            <h2>NagrikVoice</h2>
          </div>

          <p>
            Your voice matters. Speak up, report civic
            issues and help build a better community
            through technology.
          </p>

          <span className="footer-tagline">
            VOICE OF EVERY CITIZEN
          </span>
        </div>

        {/* QUICK LINKS */}

        <div className="footer-links">
          <h3>Quick Links</h3>

          <a href="#home">Home</a>
          <a href="#services">Our Services</a>
          <a href="#how-it-works">How It Works</a>
          <a href="/track-complaints">Track Complaint</a>
        </div>

        {/* SERVICES */}

        <div className="footer-links">
          <h3>Our Services</h3>

          <a href="#services">Road Issues</a>
          <a href="#services">Water Supply</a>
          <a href="#services">Garbage Management</a>
          <a href="#services">Public Safety</a>
        </div>

        {/* CONTACT */}

        <div className="footer-contact">
          <h3>Get In Touch</h3>

          <p>
            <Mail size={17} />
            Civic Support
          </p>

          <p>
            <Phone size={17} />
            Citizen Helpline
          </p>

          <p>
            <MapPin size={17} />
            Serving Every Community
          </p>
        </div>

      </div>

      {/* BOTTOM */}

      <div className="footer-bottom">
        <p>
          © 2026 NagrikVoice AI. All Rights Reserved.
        </p>

        <a href="#home">
          Back to Top <ArrowUpRight size={15} />
        </a>
      </div>

    </footer>
  );
}

export default Footer;