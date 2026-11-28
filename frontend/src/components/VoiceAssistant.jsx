import React, { useState, useRef, useEffect } from "react";

const SETTINGS_KEY = "nagrikvoice-settings";

const defaultSettings = {
  language: "te-IN",
  voiceResponse: true,
  speechSpeed: 0.9
};

const getVoiceSettings = () => {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);

    if (saved) {
      return { ...defaultSettings, ...JSON.parse(saved) };
    }
  } catch (error) {
    console.error("Unable to load voice settings:", error);
  }

  return defaultSettings;
};

function VoiceAssistant() {
  const [voiceSettings, setVoiceSettings] = useState(getVoiceSettings);
  const [language, setLanguage] = useState(() => getVoiceSettings().language);

  const [complaint, setComplaint] = useState("");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");

  const [location, setLocation] = useState(null);
  const [locationAddress, setLocationAddress] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);

  const [submittedDetails, setSubmittedDetails] = useState(null);
  const [showReview, setShowReview] = useState(false);

  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);
  const pendingResponseRef = useRef("");

  const languages = [
    { code: "te-IN", name: "Telugu" },
    { code: "hi-IN", name: "Hindi" },
    { code: "en-IN", name: "English" }
  ];

  // LOAD UPDATED SETTINGS
  useEffect(() => {
    const loadUpdatedSettings = () => {
      const savedSettings = getVoiceSettings();

      setVoiceSettings(savedSettings);
      setLanguage(savedSettings.language);
    };

    window.addEventListener("storage", loadUpdatedSettings);

    return () => {
      window.removeEventListener("storage", loadUpdatedSettings);
    };
  }, []);

  // CHANGE LANGUAGE
  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value;

    setLanguage(selectedLanguage);

    const updatedSettings = {
      ...getVoiceSettings(),
      language: selectedLanguage
    };

    setVoiceSettings(updatedSettings);

    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify(updatedSettings)
    );
  };

  // AUTOMATIC COMPLAINT LANGUAGE DETECTION
  const detectComplaintLanguage = (text) => {
    if (!text || !text.trim()) {
      return language;
    }

    // Telugu script
    if (/[\u0C00-\u0C7F]/.test(text)) {
      return "te-IN";
    }

    // Hindi / Devanagari script
    if (/[\u0900-\u097F]/.test(text)) {
      return "hi-IN";
    }

    // English fallback
    return "en-IN";
  };

  // CATEGORY DETECTION
  const detectCategory = (text) => {
    const value = (text || "").toLowerCase();

    const categories = [
      {
        name: "Road Issues",
        icon: "🛣️",
        keywords: [
          "pothole", "road", "street", "damaged road",
          "broken road", "గుంత", "రోడ్డు", "सड़क", "गड्ढा"
        ]
      },
      {
        name: "Garbage Management",
        icon: "🗑️",
        keywords: [
          "garbage", "trash", "waste", "dustbin",
          "rubbish", "చెత్త", "కుప్ప", "कचरा", "कूड़ा"
        ]
      },
      {
        name: "Water Supply",
        icon: "💧",
        keywords: [
          "water", "drinking water", "water shortage",
          "water leakage", "నీరు", "నీటి", "पानी", "जल"
        ]
      },
      {
        name: "Drainage and Sewage",
        icon: "🚰",
        keywords: [
          "drainage", "sewage", "drain", "manhole",
          "blocked drain", "మురుగు", "కాలువ",
          "नाली", "सीवर", "मैनहोल"
        ]
      },
      {
        name: "Streetlight and Electricity",
        icon: "💡",
        keywords: [
          "streetlight", "street light", "electricity",
          "power cut", "electric pole", "current",
          "విద్యుత్", "కరెంట్", "వీధి దీపం",
          "बिजली", "स्ट्रीट लाइट"
        ]
      },
      {
        name: "Public Safety",
        icon: "🚨",
        keywords: [
          "accident", "unsafe", "danger", "fire",
          "open manhole", "electric wire",
          "ప్రమాదం", "అగ్ని", "खतरा", "दुर्घटना", "आग"
        ]
      }
    ];

    for (const category of categories) {
      if (category.keywords.some((word) => value.includes(word))) {
        return {
          name: category.name,
          icon: category.icon
        };
      }
    }

    return {
      name: text.trim() ? "Other Civic Issues" : "Not Detected",
      icon: "📋"
    };
  };

  // PRIORITY DETECTION
  const detectPriority = (text) => {
    const value = (text || "").toLowerCase();

    const criticalKeywords = [
      "open manhole", "electric wire", "live wire",
      "electric shock", "fire", "flood", "major accident",
      "dangerous accident", "life threatening",
      "విద్యుత్ తీగ", "తెరిచిన మ్యాన్ హోల్", "వరద",
      "आग", "खुला मैनहोल", "बिजली का तार", "करंट", "बाढ़"
    ];

    const highKeywords = [
      "large pothole", "deep pothole", "road collapsed",
      "sewage overflow", "drainage overflow", "water flooding",
      "broken bridge", "traffic problem", "dangerous road",
      "పెద్ద గుంత", "రోడ్డు కూలిపోయింది",
      "మురుగు పొంగిపొర్లుతోంది", "बड़ा गड्ढा",
      "सड़क टूट गई", "नाली का पानी बह रहा है"
    ];

    const mediumKeywords = [
      "water shortage", "no water", "water leakage",
      "streetlight not working", "garbage overflowing",
      "blocked drainage", "road damage",
      "చెత్త", "నీటి కొరత", "నీటి లీకేజీ",
      "రోడ్డు దెబ్బతింది", "पानी की कमी",
      "पानी का रिसाव", "कचरा", "सड़क खराब"
    ];

    if (criticalKeywords.some((word) => value.includes(word))) {
      return {
        level: "CRITICAL",
        icon: "🚨",
        description: "Immediate attention required"
      };
    }

    if (highKeywords.some((word) => value.includes(word))) {
      return {
        level: "HIGH",
        icon: "⚠️",
        description: "Serious issue requiring urgent attention"
      };
    }

    if (mediumKeywords.some((word) => value.includes(word))) {
      return {
        level: "MEDIUM",
        icon: "🟠",
        description: "Needs attention soon"
      };
    }

    if (text.trim()) {
      return {
        level: "LOW",
        icon: "🟢",
        description: "Regular complaint"
      };
    }

    return {
      level: "NOT SET",
      icon: "⏳",
      description: "Waiting for complaint"
    };
  };

  const detectedCategory = detectCategory(complaint);
  const detectedPriority = detectPriority(complaint);

  // TRANSLATED CATEGORY
  const getLocalizedCategory = (category, selectedLanguage) => {
    const translations = {
      "te-IN": {
        "Road Issues": "రోడ్డు సమస్యలు",
        "Garbage Management": "చెత్త నిర్వహణ",
        "Water Supply": "నీటి సరఫరా",
        "Drainage and Sewage": "మురుగు నీటి సమస్యలు",
        "Streetlight and Electricity": "వీధి దీపాలు మరియు విద్యుత్ సమస్యలు",
        "Public Safety": "ప్రజా భద్రత",
        "Other Civic Issues": "ఇతర పౌర సమస్యలు",
        "Not Detected": "గుర్తించబడలేదు"
      },

      "hi-IN": {
        "Road Issues": "सड़क की समस्याएँ",
        "Garbage Management": "कचरा प्रबंधन",
        "Water Supply": "पानी की आपूर्ति",
        "Drainage and Sewage": "नाली और सीवेज की समस्याएँ",
        "Streetlight and Electricity": "स्ट्रीट लाइट और बिजली की समस्याएँ",
        "Public Safety": "सार्वजनिक सुरक्षा",
        "Other Civic Issues": "अन्य नागरिक समस्याएँ",
        "Not Detected": "पहचान नहीं हुई"
      }
    };

    return translations[selectedLanguage]?.[category] || category;
  };

  // TRANSLATED PRIORITY
  const getLocalizedPriority = (priority, selectedLanguage) => {
    const translations = {
      "te-IN": {
        CRITICAL: "అత్యంత అత్యవసరం",
        HIGH: "అధిక ప్రాధాన్యత",
        MEDIUM: "మధ్యస్థ ప్రాధాన్యత",
        LOW: "తక్కువ ప్రాధాన్యత"
      },

      "hi-IN": {
        CRITICAL: "अत्यंत आवश्यक",
        HIGH: "उच्च प्राथमिकता",
        MEDIUM: "मध्यम प्राथमिकता",
        LOW: "कम प्राथमिकता"
      }
    };

    return translations[selectedLanguage]?.[priority] || priority;
  };

  // TEXT TO SPEECH USING EDGE TTS BACKEND
const speakText = async (text, speechLanguage = language) => {
  if (!voiceSettings.voiceResponse || !text) return;

  try {
    // Stop previous speech
    window.speechSynthesis?.cancel();

    setSpeaking(true);
    setMessage("Generating voice response...");

    const response = await fetch("http://127.0.0.1:5000/api/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: text,
        language: speechLanguage
      })
    });

    if (!response.ok) {
      throw new Error("Unable to generate voice response.");
    }

    // Receive generated audio
    const audioBlob = await response.blob();
    const audioURL = URL.createObjectURL(audioBlob);

    const audio = new Audio(audioURL);

    audio.playbackRate =
      Number(voiceSettings.speechSpeed) || 0.9;

    audio.onended = () => {
      URL.revokeObjectURL(audioURL);
      setSpeaking(false);
      setMessage("Voice response completed.");
    };

    audio.onerror = () => {
      URL.revokeObjectURL(audioURL);
      setSpeaking(false);
      setMessage("Unable to play voice response.");
    };

    await audio.play();

  } catch (error) {
    console.error("Edge TTS Error:", error);

    setSpeaking(false);
    setMessage("Voice response failed. Please check your backend.");
  }
};

  // ACKNOWLEDGEMENT IN COMPLAINT LANGUAGE
  const getAcknowledgement = (text) => {
    const responseLanguage = detectComplaintLanguage(text);

    const category = detectCategory(text);
    const priority = detectPriority(text);

    const translatedCategory = getLocalizedCategory(
      category.name,
      responseLanguage
    );

    const translatedPriority = getLocalizedPriority(
      priority.level,
      responseLanguage
    );

    if (responseLanguage === "te-IN") {
      return `మీ ఫిర్యాదు స్వీకరించబడింది. మీ సమస్య: ${text}. గుర్తించిన విభాగం: ${translatedCategory}. ప్రాధాన్యత: ${translatedPriority}. దయచేసి మీ ఫిర్యాదును పరిశీలించి సమర్పించండి.`;
    }

    if (responseLanguage === "hi-IN") {
      return `आपकी शिकायत प्राप्त हो गई है। आपकी समस्या: ${text}. श्रेणी: ${translatedCategory}. प्राथमिकता: ${translatedPriority}. कृपया अपनी शिकायत की जांच करके जमा करें।`;
    }

    return `Your complaint has been received. Your issue is: ${text}. Detected category: ${category.name}. Priority: ${priority.level}. Please review and submit your complaint.`;
  };

  // VOICE RECOGNITION
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessage("Speech recognition is not supported. Please use Chrome.");
      return;
    }

    window.speechSynthesis?.cancel();

    const recognition = new SpeechRecognition();

    // Selected language is used to recognize the spoken complaint.
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognitionRef.current = recognition;
    pendingResponseRef.current = "";

    recognition.onstart = () => {
      setListening(true);
      setMessage("Listening... Please speak your complaint.");
    };

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;

      setComplaint((previous) =>
        previous.trim()
          ? `${previous.trim()} ${spokenText}`
          : spokenText
      );

      pendingResponseRef.current = spokenText;

      setMessage("Your complaint has been recognized.");
    };

    recognition.onerror = (event) => {
      setListening(false);
      setMessage(`Voice recognition error: ${event.error}`);
    };

    recognition.onend = () => {
      setListening(false);

      if (pendingResponseRef.current) {
        const spokenComplaint = pendingResponseRef.current;

        const responseLanguage =
          detectComplaintLanguage(spokenComplaint);

        const response = getAcknowledgement(spokenComplaint);

        pendingResponseRef.current = "";

        if (voiceSettings.voiceResponse) {
          setTimeout(() => {
            speakText(response, responseLanguage);
          }, 300);
        }
      }
    };

    try {
      recognition.start();
    } catch (error) {
      setListening(false);
      setMessage("Unable to start microphone. Please try again.");
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  // PHOTO UPLOAD
  const handlePhotoChange = (event) => {
    const selectedPhoto = event.target.files[0];

    if (!selectedPhoto) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(selectedPhoto.type)) {
      setMessage("Please upload a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (selectedPhoto.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setPhoto(selectedPhoto);
    setPreview(URL.createObjectURL(selectedPhoto));
    setMessage("Photo uploaded successfully.");
  };

  // REMOVE PHOTO
  const removePhoto = () => {
    if (preview) URL.revokeObjectURL(preview);

    setPhoto(null);
    setPreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // LOCATION
  const getLocation = () => {
    if (!navigator.geolocation) {
      setMessage("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);
    setMessage("Getting your current location...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setLocation({ latitude, longitude });

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          if (!response.ok) {
            throw new Error("Address lookup failed");
          }

          const data = await response.json();

          setLocationAddress(
            data.display_name || "Address not available"
          );
        } catch (error) {
          setLocationAddress("Unable to find address.");
        }

        setLocationLoading(false);
        setMessage("Location captured successfully.");
      },
      (error) => {
        setLocationLoading(false);

        if (error.code === 1) {
          setMessage("Please allow location access in your browser.");
        } else {
          setMessage("Unable to get your location. Please try again.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  // REVIEW
  const reviewComplaint = (event) => {
    event.preventDefault();

    if (!complaint.trim()) {
      setMessage("Please enter or speak your complaint.");
      return;
    }

    setShowReview(true);
    setMessage("Please review your complaint details.");
  };

  // SUBMIT
  const submitComplaint = async () => {
    if (!complaint.trim()) {
      setMessage("Please enter or speak your complaint.");
      setShowReview(false);
      return;
    }

    setSubmitting(true);
    setMessage("Submitting your complaint...");

    const complaintLanguage = detectComplaintLanguage(complaint);

    const formData = new FormData();

    formData.append("complaint", complaint);
    formData.append("language", complaintLanguage);
    formData.append("category", detectedCategory.name);
    formData.append("priority", detectedPriority.level);

    if (photo) {
      formData.append("photo", photo);
    }

    if (location) {
      formData.append("latitude", location.latitude);
      formData.append("longitude", location.longitude);
      formData.append("address", locationAddress);
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/complaints",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit complaint.");
      }

      // Supports both direct and nested backend responses.
      const savedComplaint = data.data || data;

      const rawId =
        savedComplaint.reference_id ||
        savedComplaint.id ||
        savedComplaint.complaint_id ||
        "";

      const referenceId = rawId
        ? String(rawId).startsWith("NV-")
          ? String(rawId)
          : `NV-${String(rawId).padStart(4, "0")}`
        : "Submitted successfully";

      setSubmittedDetails({
        referenceId,
        complaint,
        category: detectedCategory.name,
        priority: detectedPriority.level,
        language: complaintLanguage,
        address: locationAddress,
        hasPhoto: Boolean(photo)
      });

      setMessage("Your complaint was submitted successfully!");

      setComplaint("");
      removePhoto();
      setLocation(null);
      setLocationAddress("");
      setShowReview(false);

    } catch (error) {
      console.error("Complaint submission error:", error);

      setMessage(
        error.message ||
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // CLEANUP
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      window.speechSynthesis?.cancel();

      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return (
    <section className="voice-assistant-section">
      <div className="voice-assistant-container">

        <div className="voice-heading">
          <span className="section-label">
            VOICE FIRST COMPLAINT SYSTEM
          </span>

          <h2>Register Your Complaint</h2>

          <p>
            Speak or type your civic issue in your preferred
            language. Our system will identify the category
            and suggested priority.
          </p>
        </div>

        <div className="voice-assistant-card">

          <div className="form-group">
            <label>Select Your Speaking Language</label>

            <select
              value={language}
              onChange={handleLanguageChange}
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="voice-settings-info">
            <p>
              🔊 Voice response:{" "}
              <strong>
                {voiceSettings.voiceResponse ? "Enabled" : "Disabled"}
              </strong>
            </p>

            <p>
              ⚡ Speech speed:{" "}
              <strong>
                {Number(voiceSettings.speechSpeed).toFixed(1)}x
              </strong>
            </p>
          </div>

          <div className="voice-controls">
            <button
              type="button"
              onClick={startListening}
              disabled={listening || submitting || showReview}
              className="voice-button"
            >
              🎤 {listening ? "Listening..." : "Start Speaking"}
            </button>

            {listening && (
              <button
                type="button"
                onClick={stopListening}
                className="stop-button"
              >
                ⏹ Stop Voice
              </button>
            )}

            {speaking && (
              <button
                type="button"
                onClick={stopSpeaking}
                className="stop-button"
              >
                🔇 Stop Response
              </button>
            )}
          </div>

          {message && (
            <p className="voice-message" role="status">
              {message}
            </p>
          )}

          <form onSubmit={reviewComplaint}>

            <div className="form-group">
              <label htmlFor="complaint">
                Describe Your Complaint
              </label>

              <textarea
                id="complaint"
                rows="5"
                placeholder="Example: There is a large pothole near my street..."
                value={complaint}
                disabled={showReview || submitting}
                onChange={(event) => setComplaint(event.target.value)}
              />
            </div>

            {/* CATEGORY */}
            <div className="detected-category-card">
              <div className="detected-category-heading">
                <span className="category-icon">
                  {detectedCategory.icon}
                </span>

                <div>
                  <span className="category-label">
                    AI DETECTED CATEGORY
                  </span>

                  <h3>{detectedCategory.name}</h3>
                </div>
              </div>

              {complaint.trim() && (
                <div className="category-detected-message">
                  ✓ Complaint category automatically detected
                </div>
              )}
            </div>

            {/* PRIORITY */}
            <div className="detected-priority-card">
              <div className="priority-heading">
                <span className="priority-icon">
                  {detectedPriority.icon}
                </span>

                <div>
                  <span className="priority-label">
                    AI DETECTED PRIORITY
                  </span>

                  <h3 className={`priority-${detectedPriority.level.toLowerCase()}`}>
                    {detectedPriority.level}
                  </h3>

                  <p>{detectedPriority.description}</p>
                </div>
              </div>

              {complaint.trim() && (
                <div className="priority-detected-message">
                  ✓ Complaint urgency automatically assessed
                </div>
              )}
            </div>

            {/* PHOTO */}
            <div className="form-group">
              <label>Upload Complaint Photo (Optional)</label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                ref={fileInputRef}
                disabled={showReview || submitting}
                onChange={handlePhotoChange}
              />

              {preview && (
                <div className="photo-preview">
                  <img
                    src={preview}
                    alt="Complaint preview"
                    style={{
                      width: "180px",
                      height: "140px",
                      objectFit: "cover",
                      borderRadius: "10px",
                      marginTop: "12px"
                    }}
                  />

                  {!showReview && (
                    <button
                      type="button"
                      onClick={removePhoto}
                      className="remove-photo-button"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* LOCATION */}
            <div className="form-group">
              <label>Complaint Location (Optional)</label>

              <button
                type="button"
                onClick={getLocation}
                disabled={locationLoading || showReview || submitting}
                className="location-button"
              >
                📍 {locationLoading
                  ? "Getting Location..."
                  : "Get My Current Location"}
              </button>

              {location && (
                <div className="location-details">
                  <p>✓ Location captured successfully</p>

                  <p>
                    <strong>Address:</strong>{" "}
                    {locationAddress || "Finding address..."}
                  </p>

                  <p>
                    <strong>Latitude:</strong> {location.latitude}
                  </p>

                  <p>
                    <strong>Longitude:</strong> {location.longitude}
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || listening || locationLoading}
              className="submit-complaint-button"
            >
              📋 Review Complaint
            </button>

          </form>

          {/* REVIEW */}
          {showReview && (
            <div className="complaint-review-card">
              <h2>📋 Review Your Complaint</h2>

              <p>Please verify your details before submitting.</p>

              <div className="review-item">
                <strong>Complaint:</strong>
                <p>{complaint}</p>
              </div>

              <div className="review-item">
                <strong>Category:</strong>
                <p>{detectedCategory.icon} {detectedCategory.name}</p>
              </div>

              <div className="review-item">
                <strong>Priority:</strong>
                <p>{detectedPriority.icon} {detectedPriority.level}</p>
              </div>

              <div className="review-item">
                <strong>Language:</strong>
                <p>
                  {languages.find(
                    (item) => item.code === detectComplaintLanguage(complaint)
                  )?.name}
                </p>
              </div>

              <div className="review-item">
                <strong>Location:</strong>
                <p>{locationAddress || "Not provided"}</p>
              </div>

              <div className="review-item">
                <strong>Photo:</strong>
                {preview ? (
                  <img src={preview} alt="Complaint" width="150" />
                ) : (
                  <p>No photo uploaded</p>
                )}
              </div>

              <div className="review-buttons">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowReview(false)}
                >
                  ✏️ Edit Complaint
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={submitComplaint}
                >
                  {submitting ? "Submitting..." : "✓ Confirm & Submit"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* SUCCESS */}
        {submittedDetails && (
          <div className="complaint-success-card">
            <h2>✅ Complaint Submitted Successfully!</h2>

            <p>
              <strong>Reference ID:</strong>{" "}
              {submittedDetails.referenceId}
            </p>

            <p>
              <strong>Complaint:</strong>{" "}
              {submittedDetails.complaint}
            </p>

            <p>
              <strong>Category:</strong>{" "}
              {submittedDetails.category}
            </p>

            <p>
              <strong>Priority:</strong>{" "}
              {submittedDetails.priority}
            </p>

            <p>
              <strong>Language:</strong>{" "}
              {languages.find(
                (item) => item.code === submittedDetails.language
              )?.name}
            </p>

            <p>
              <strong>Location:</strong>{" "}
              {submittedDetails.address || "Not provided"}
            </p>

            <p>
              <strong>Photo:</strong>{" "}
              {submittedDetails.hasPhoto ? "Uploaded" : "Not uploaded"}
            </p>

            <p>Please save your reference ID to track your complaint.</p>
          </div>
        )}

      </div>
    </section>
  );
}

export default VoiceAssistant;