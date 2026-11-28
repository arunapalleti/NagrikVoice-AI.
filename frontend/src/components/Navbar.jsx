import React, { useState } from "react";
import {
  ShieldCheck,
  Menu,
  X,
  ArrowRight,
  Settings as SettingsIcon
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo" onClick={closeMenu}>
        <div className="logo-icon">
          <ShieldCheck size={28} />
        </div>

        <div className="logo-text">
          <h2>
            NagrikVoice <span>AI</span>
          </h2>
          <p>Citizen Connect Platform</p>
        </div>
      </Link>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/" onClick={closeMenu}>Home</Link>

        <a href="/#services" onClick={closeMenu}>Services</a>

        <a href="/#how-it-works" onClick={closeMenu}>How It Works</a>

        <Link to="/dashboard" onClick={closeMenu}>Dashboard</Link>

        <Link to="/track-complaints" onClick={closeMenu}>
          Track Complaints
        </Link>

        <Link
          to="/settings"
          className="settings-nav-link"
          onClick={closeMenu}
        >
          <SettingsIcon size={17} />
          Settings
        </Link>

        <a href="/#voice" className="mobile-report-button" onClick={closeMenu}>
          Report an Issue <ArrowRight size={17} />
        </a>
      </div>

      <a href="/#voice" className="nav-button">
        Report an Issue
        <ArrowRight size={17} />
      </a>

      <button
        className="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>
    </nav>
  );
}

export default Navbar;