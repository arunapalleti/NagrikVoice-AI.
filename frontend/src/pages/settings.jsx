
import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./Settings.css";

const defaultSettings = {
  language: "te-IN",
  voiceResponse: true,
  speechSpeed: 0.9,
  notifications: true,
  theme: "light"
};

function getSavedSettings() {
  try {
    const saved = localStorage.getItem("nagrikvoice-settings");
    return saved
      ? { ...defaultSettings, ...JSON.parse(saved) }
      : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

function Settings() {
  const [settings, setSettings] = useState(getSavedSettings);
  const [message, setMessage] = useState("");

  // Save preferences and apply the selected theme
  useEffect(() => {
    localStorage.setItem(
      "nagrikvoice-settings",
      JSON.stringify(settings)
    );

    document.documentElement.setAttribute(
      "data-theme",
      settings.theme
    );
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value
    }));

    setMessage("Settings saved successfully!");
    window.setTimeout(() => setMessage(""), 2500);
  };

  const resetSettings = () => {
    setSettings({ ...defaultSettings });
    setMessage("Settings restored to default!");
    window.setTimeout(() => setMessage(""), 2500);
  };

  return (
    <>
      <Navbar />

      <main className="settings-page">
        <div className="settings-container">

          <div className="settings-heading">
            <span className="settings-tag">PERSONALIZE YOUR EXPERIENCE</span>
            <h1>Application Settings</h1>
            <p>
              Customize your NagrikVoice experience according
              to your preferences.
            </p>
          </div>

          {message && (
            <div className="settings-message">
              {message}
            </div>
          )}

          {/* Language Settings */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon purple">🌐</div>
              <div>
                <h2>Language Preferences</h2>
                <p>Choose your preferred complaint language.</p>
              </div>
            </div>

            <label htmlFor="preferred-language">
              Default Language
            </label>

            <select
              id="preferred-language"
              value={settings.language}
              onChange={(e) =>
                updateSetting("language", e.target.value)
              }
            >
              <option value="te-IN">Telugu</option>
              <option value="hi-IN">Hindi</option>
              <option value="en-IN">English</option>
            </select>
          </section>

          {/* Voice Settings */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon blue">🎙️</div>
              <div>
                <h2>Voice Settings</h2>
                <p>Customize your voice assistant.</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <h3>Voice Responses</h3>
                <p>Allow the assistant to speak its responses.</p>
              </div>

              <input
                type="checkbox"
                checked={settings.voiceResponse}
                onChange={(e) =>
                  updateSetting("voiceResponse", e.target.checked)
                }
              />
            </div>

            <div className="settings-speed">
              <label htmlFor="speech-speed">
                Speech Speed: {Number(settings.speechSpeed).toFixed(1)}x
              </label>

              <input
                id="speech-speed"
                type="range"
                min="0.5"
                max="1.5"
                step="0.1"
                value={settings.speechSpeed}
                onChange={(e) =>
                  updateSetting("speechSpeed", Number(e.target.value))
                }
              />
              <div className="speed-labels">
                <span>Slow</span>
                <span>Normal</span>
                <span>Fast</span>
              </div>
            </div>
          </section>

          {/* Notification Settings */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon orange">🔔</div>
              <div>
                <h2>Notifications</h2>
                <p>Manage your notification preferences.</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <h3>Complaint Status Notifications</h3>
                <p>Enable notifications for complaint updates.</p>
              </div>

              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) =>
                  updateSetting("notifications", e.target.checked)
                }
              />
            </div>

            <p className="settings-note">
              Note: This saves your notification preference.
              Actual alerts require a notification service.
            </p>
          </section>

          {/* Appearance Settings */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon pink">🎨</div>
              <div>
                <h2>Appearance</h2>
                <p>Choose how NagrikVoice looks.</p>
              </div>
            </div>

            <div className="theme-options">
              <button
                className={
                  settings.theme === "light"
                    ? "theme-choice selected"
                    : "theme-choice"
                }
                onClick={() => updateSetting("theme", "light")}
              >
                ☀️ Light Mode
              </button>

              <button
                className={
                  settings.theme === "dark"
                    ? "theme-choice selected"
                    : "theme-choice"
                }
                onClick={() => updateSetting("theme", "dark")}
              >
                🌙 Dark Mode
              </button>
            </div>
          </section>

          {/* Privacy Settings */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon green">🛡️</div>
              <div>
                <h2>Privacy & Permissions</h2>
                <p>Manage browser permissions for the application.</p>
              </div>
            </div>

            <div className="permission-item">
              <span>🎤 Microphone</span>
              <span>Managed by browser</span>
            </div>

            <div className="permission-item">
              <span>📍 Location</span>
              <span>Managed by browser</span>
            </div>

            <div className="permission-item">
              <span>📷 Photo Upload</span>
              <span>Allowed when selected</span>
            </div>

            <p className="settings-note">
              You can manage microphone and location permissions
              through your browser's site settings.
            </p>
          </section>

          {/* Reset */}
          <div className="settings-actions">
            <button
              className="reset-settings"
              onClick={resetSettings}
            >
              Reset to Default Settings
            </button>
          </div>

        </div>
      </main>
    </>
  );
}

export default Settings;
