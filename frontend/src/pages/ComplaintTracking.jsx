import React, { useState, useRef, useEffect } from "react";
import Navbar from "../components/Navbar";
import VoiceAssistant from "../components/VoiceAssistant";
import "./ComplaintTracking.css";
const API_URL = "https://nagrikvoice-ai-backend.onrender.com";
const SETTINGS_KEY = "nagrikvoice-settings";

// ------------------------------------
// VOICE SETTINGS
// ------------------------------------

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

// ------------------------------------
// NORMALIZE COMPLAINT LANGUAGE
// ------------------------------------

const getComplaintLanguage = (complaint) => {
  const savedLanguage =
    complaint.language ||
    complaint.language_code ||
    complaint.preferred_language ||
    "en-IN";

  const value = String(savedLanguage).toLowerCase();

  if (
    value.includes("te") ||
    value.includes("telugu")
  ) {
    return "te-IN";
  }

  if (
    value.includes("hi") ||
    value.includes("hindi")
  ) {
    return "hi-IN";
  }

  return "en-IN";
};

// ------------------------------------
// LOCALIZED STATUS VOICE RESPONSE
// ------------------------------------

const getTrackingVoiceMessage = (
  referenceId,
  status,
  language
) => {
  const value = (status || "Pending").toLowerCase();

  let englishStatus = "Pending";
  let teluguStatus = "పెండింగ్‌లో ఉంది";
  let hindiStatus = "लंबित है";

  if (
    value.includes("resolved") ||
    value.includes("completed") ||
    value.includes("closed")
  ) {
    englishStatus = "Resolved";
    teluguStatus = "పరిష్కరించబడింది";
    hindiStatus = "हल हो गई है";
  } else if (
    value.includes("progress") ||
    value.includes("working") ||
    value.includes("processing")
  ) {
    englishStatus = "In Progress";
    teluguStatus = "పరిష్కార ప్రక్రియలో ఉంది";
    hindiStatus = "प्रगति पर है";
  } else if (
    value.includes("assigned") ||
    value.includes("accepted")
  ) {
    englishStatus = "Assigned";
    teluguStatus = "సంబంధిత విభాగానికి కేటాయించబడింది";
    hindiStatus = "संबंधित विभाग को सौंप दी गई है";
  } else if (
    value.includes("review") ||
    value.includes("pending")
  ) {
    englishStatus = "Under Review";
    teluguStatus = "పరిశీలనలో ఉంది";
    hindiStatus = "समीक्षा के अधीन है";
  }

  if (language === "te-IN") {
    return (
      `మీ ఫిర్యాదు కనుగొనబడింది. ` +
      `మీ ఫిర్యాదు రిఫరెన్స్ నంబర్ ${referenceId}. ` +
      `ప్రస్తుత స్థితి ${teluguStatus}. ` +
      `మీ ఫిర్యాదు వివరాల కోసం ట్రాకింగ్ పేజీని చూడండి.`
    );
  }

  if (language === "hi-IN") {
    return (
      `आपकी शिकायत मिल गई है। ` +
      `आपकी शिकायत का संदर्भ नंबर ${referenceId} है। ` +
      `वर्तमान स्थिति ${hindiStatus}। ` +
      `अधिक जानकारी के लिए ट्रैकिंग पेज देखें।`
    );
  }

  return (
    `Your complaint has been found. ` +
    `Your complaint reference number is ${referenceId}. ` +
    `Its current status is ${englishStatus}. ` +
    `Please check the tracking page for more details.`
  );
};

// ------------------------------------
// SUGGESTED SOLUTIONS
// ------------------------------------

const getSolutions = (text) => {
  const value = (text || "").toLowerCase();

  if (
    /pothole|road|street|footpath|manhole|traffic|road damage|గుంత|రోడ్డు|सड़क|गड्ढा/.test(value)
  ) {
    return [
      "The concerned municipal road department should inspect the damaged road.",
      "The pothole or damaged road section should be repaired.",
      "Warning signs should be placed until the repair is completed."
    ];
  }

  if (
    /garbage|trash|waste|dustbin|rubbish|చెత్త|कचरा|कूड़ा/.test(value)
  ) {
    return [
      "The sanitation department should inspect the affected area.",
      "Garbage should be collected and disposed of properly.",
      "Regular cleaning and waste collection should be arranged."
    ];
  }

  if (
    /water|drinking water|water shortage|నీరు|నీటి|पानी|जल/.test(value)
  ) {
    return [
      "The water supply department should inspect the issue.",
      "The water supply interruption should be resolved.",
      "Water leakage or damaged pipelines should be repaired."
    ];
  }

  if (
    /drainage|sewage|drain|కాలువ|మురుగు|नाली|सीवर/.test(value)
  ) {
    return [
      "The drainage department should inspect the blocked drain.",
      "The drainage system should be cleaned.",
      "Sewage overflow should be cleared immediately."
    ];
  }

  if (
    /streetlight|street light|electricity|power cut|current|విద్యుత్|కరెంట్|बिजली/.test(value)
  ) {
    return [
      "The electricity department should inspect the affected location.",
      "Damaged electrical equipment should be repaired.",
      "Non-working streetlights should be replaced or repaired."
    ];
  }

  return [
    "The concerned municipal department should investigate the complaint.",
    "The issue should be verified at the reported location.",
    "Appropriate action should be taken to resolve the problem."
  ];
};

// ------------------------------------
// REFERENCE ID NORMALIZATION
// ------------------------------------

const normalizeReferenceId = (value) => {
  if (!value) return "";

  const cleaned = String(value)
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");

  if (cleaned.startsWith("NV-")) {
    const digits = cleaned.match(/\d+/);

    if (digits) {
      return `NV-${digits[0].padStart(4, "0")}`;
    }

    return cleaned;
  }

  const digits = cleaned.match(/\d+/);

  if (digits) {
    return `NV-${digits[0].padStart(4, "0")}`;
  }

  return cleaned;
};

// ------------------------------------
// STATUS PROGRESS
// ------------------------------------

const getStatusStep = (status) => {
  const value = (status || "").toLowerCase();

  if (
    value.includes("resolved") ||
    value.includes("completed") ||
    value.includes("closed")
  ) {
    return 4;
  }

  if (
    value.includes("progress") ||
    value.includes("working") ||
    value.includes("processing")
  ) {
    return 3;
  }

  if (
    value.includes("assigned") ||
    value.includes("accepted")
  ) {
    return 2;
  }

  if (
    value.includes("review") ||
    value.includes("pending")
  ) {
    return 1;
  }

  return 0;
};

// ------------------------------------
// MAIN COMPONENT
// ------------------------------------

function ComplaintTracking() {
  const [voiceSettings, setVoiceSettings] = useState(getVoiceSettings);

  const [language, setLanguage] = useState(
    () => getVoiceSettings().language
  );

  const [referenceId, setReferenceId] = useState("");
  const [complaintData, setComplaintData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const recognitionRef = useRef(null);
  const audioRef = useRef(null);

  // ------------------------------------
  // LOAD UPDATED SETTINGS
  // ------------------------------------

  useEffect(() => {
    const loadSettings = () => {
      const settings = getVoiceSettings();

      setVoiceSettings(settings);
      setLanguage(settings.language);
    };

    window.addEventListener("storage", loadSettings);

    return () => {
      window.removeEventListener("storage", loadSettings);
    };
  }, []);

  // ------------------------------------
  // VOICE RESPONSE USING EDGE TTS
  // ------------------------------------

  const speak = async (text, speechLanguage = "en-IN") => {
    if (!voiceSettings.voiceResponse || !text) return;

    try {
      window.speechSynthesis?.cancel();

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      setSpeaking(true);
      setMessage("Generating voice response...");

      const response = await fetch(`${API_URL}/api/speech`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text,
          language: speechLanguage
        })
      });

      if (!response.ok) {
        throw new Error("Unable to generate voice response.");
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.playbackRate =
        Number(voiceSettings.speechSpeed) || 0.9;

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
        setSpeaking(false);
        setMessage("Voice response completed.");
      };

      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
        setSpeaking(false);
        setMessage("Unable to play voice response.");
      };

      await audio.play();

    } catch (error) {
      console.error("Edge TTS Error:", error);

      setSpeaking(false);
      setMessage(
        "Voice response failed. Please check your backend."
      );
    }
  };

  // ------------------------------------
  // STOP SPEECH
  // ------------------------------------

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    window.speechSynthesis?.cancel();

    setSpeaking(false);
  };

  // ------------------------------------
  // COMPLAINT STATUS MESSAGE (ENGLISH UI)
  // ------------------------------------

  const getStatusMessage = (status) => {
    const value = (status || "").toLowerCase();

    if (
      value.includes("resolved") ||
      value.includes("completed") ||
      value.includes("closed")
    ) {
      return "Your complaint has been resolved successfully.";
    }

    if (
      value.includes("progress") ||
      value.includes("working") ||
      value.includes("processing")
    ) {
      return "Your complaint is currently being worked on.";
    }

    if (
      value.includes("assigned") ||
      value.includes("accepted")
    ) {
      return "Your complaint has been assigned to the concerned department.";
    }

    if (value.includes("pending")) {
      return "Your complaint is waiting for further action.";
    }

    return "Your complaint has been registered and is awaiting review.";
  };

  // ------------------------------------
  // TRACK COMPLAINT BY REFERENCE ID
  // ------------------------------------

  const trackComplaintById = async (id) => {
    const normalizedId = normalizeReferenceId(id);

    if (!normalizedId) {
      setMessage("Please enter a valid complaint Reference ID.");
      return;
    }

    stopSpeaking();

    setLoading(true);
    setMessage("Searching for your complaint...");
    setComplaintData(null);

    try {
      const response = await fetch(
        `${API_URL}/api/complaints/${encodeURIComponent(normalizedId)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Complaint not found. Please check your Reference ID."
        );
      }

      const complaint = data.data || data.complaint || data;

      // Save complaint details
      setComplaintData(complaint);
      setReferenceId(normalizedId);

      setMessage("Complaint details retrieved successfully.");

      // --------------------------------
      // DETECT LANGUAGE FROM SAVED COMPLAINT
      // --------------------------------

      const complaintLanguage = getComplaintLanguage(complaint);

      console.log(
        "Complaint language:",
        complaintLanguage
      );

      // Get complaint status
      const status = complaint.status || "Pending";

      // Generate voice response in complaint language
      const responseText = getTrackingVoiceMessage(
        normalizedId,
        status,
        complaintLanguage
      );

      // Speak in Telugu / Hindi / English
      speak(responseText, complaintLanguage);

    } catch (error) {
      console.error("Complaint tracking error:", error);

      setComplaintData(null);
      setMessage(
        error.message || "Unable to track your complaint."
      );

    } finally {
      setLoading(false);
    }
  };

  // ------------------------------------
  // MANUAL TRACKING
  // ------------------------------------

  const trackComplaint = (event) => {
    event.preventDefault();

    if (!referenceId.trim()) {
      setMessage("Please enter your complaint Reference ID.");
      return;
    }

    trackComplaintById(referenceId);
  };

  // ------------------------------------
  // VOICE RECOGNITION
  // ------------------------------------

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessage(
        "Voice recognition is not supported. Please use Google Chrome."
      );
      return;
    }

    stopSpeaking();

    const recognition = new SpeechRecognition();

    // Reference IDs contain English letters and numbers.
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
      setMessage("Listening... Please say your Reference ID.");
    };

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;

      const normalizedId = normalizeReferenceId(spokenText);

      setReferenceId(normalizedId);

      setMessage(`Recognized Reference ID: ${normalizedId}`);

      trackComplaintById(normalizedId);
    };

    recognition.onerror = (event) => {
      setListening(false);

      setMessage(
        `Voice recognition error: ${event.error}`
      );
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      setListening(false);
      setMessage("Unable to start microphone. Please try again.");
    }
  };

  // ------------------------------------
  // STOP LISTENING
  // ------------------------------------

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  // ------------------------------------
  // IMAGE URL
  // ------------------------------------

  const getImageUrl = (photo) => {
    if (!photo) return "";

    if (
      photo.startsWith("http://") ||
      photo.startsWith("https://") ||
      photo.startsWith("blob:")
    ) {
      return photo;
    }

    const cleanPath = photo.replace(/^\/+/, "");

    return `${API_URL}/${cleanPath}`;
  };

  // ------------------------------------
  // COMPLAINT DETAILS
  // ------------------------------------

  const complaintText =
    complaintData?.complaint ||
    complaintData?.description ||
    complaintData?.complaint_text ||
    "Not available";

  const category =
    complaintData?.category || "Not available";

  const priority =
    complaintData?.priority || "Not available";

  const status =
    complaintData?.status || "Pending";

  const createdAt =
    complaintData?.created_at ||
    complaintData?.createdAt ||
    complaintData?.date ||
    "Not available";

  const photo =
    complaintData?.photo ||
    complaintData?.image ||
    complaintData?.image_url ||
    complaintData?.photo_url ||
    "";

  const address =
    complaintData?.address ||
    complaintData?.location ||
    "Not provided";

  const solutions = complaintData
    ? getSolutions(complaintText)
    : [];

  const currentStep = getStatusStep(status);

  // ------------------------------------
  // CLEANUP
  // ------------------------------------

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      if (audioRef.current) {
        audioRef.current.pause();
      }

      window.speechSynthesis?.cancel();
    };
  }, []);

  // ------------------------------------
  // UI
  // ------------------------------------

  return (
    <div className="complaint-tracking-page">

      <Navbar />

      <section className="tracking-section">

        <div className="tracking-container">

          {/* HEADING */}

          <div className="tracking-heading">

            <span className="section-label">
              NAGRIKVOICE AI
            </span>

            <h1>Track Your Complaint</h1>

            <p>
              Enter your complaint Reference ID to check
              the latest status and progress of your complaint.
            </p>

          </div>

          {/* TRACKING CARD */}

          <div className="tracking-card">

            <form onSubmit={trackComplaint}>

              <div className="form-group">

                <label htmlFor="referenceId">
                  Complaint Reference ID
                </label>

                <input
                  id="referenceId"
                  type="text"
                  placeholder="Example: NV-0001"
                  value={referenceId}
                  onChange={(event) =>
                    setReferenceId(event.target.value.toUpperCase())
                  }
                  disabled={loading || listening}
                />

              </div>

              <div className="tracking-buttons">

                <button
                  type="submit"
                  className="track-button"
                  disabled={loading || listening}
                >
                  {loading ? "Searching..." : "🔍 Track Complaint"}
                </button>

                <button
                  type="button"
                  className="voice-track-button"
                  onClick={startListening}
                  disabled={loading || listening}
                >
                  🎤 {listening ? "Listening..." : "Speak Reference ID"}
                </button>

                {listening && (
                  <button
                    type="button"
                    className="stop-button"
                    onClick={stopListening}
                  >
                    ⏹ Stop
                  </button>
                )}

                {speaking && (
                  <button
                    type="button"
                    className="stop-button"
                    onClick={stopSpeaking}
                  >
                    🔇 Stop Voice
                  </button>
                )}

              </div>

            </form>

            {message && (
              <div className="tracking-message" role="status">
                {message}
              </div>
            )}

          </div>

          {/* COMPLAINT DETAILS */}

          {complaintData && (

            <div className="tracking-result-card">

              <div className="tracking-result-heading">

                <h2>Complaint Details</h2>

                <span className="complaint-status-badge">
                  {status}
                </span>

              </div>

              <div className="tracking-details-grid">

                <div className="tracking-detail-item">
                  <strong>Reference ID</strong>
                  <p>
                    {complaintData.reference_id ||
                      complaintData.referenceId ||
                      complaintData.id ||
                      referenceId}
                  </p>
                </div>

                <div className="tracking-detail-item">
                  <strong>Category</strong>
                  <p>{category}</p>
                </div>

                <div className="tracking-detail-item">
                  <strong>Priority</strong>
                  <p>{priority}</p>
                </div>

                <div className="tracking-detail-item">
                  <strong>Submitted Date</strong>
                  <p>{createdAt}</p>
                </div>

                <div className="tracking-detail-item">
                  <strong>Location</strong>
                  <p>{address}</p>
                </div>

              </div>

              {/* COMPLAINT DESCRIPTION */}

              <div className="tracking-complaint-description">

                <h3>Complaint Description</h3>

                <p>{complaintText}</p>

              </div>

              {/* COMPLAINT IMAGE */}

              {photo && (

                <div className="tracking-photo-section">

                  <h3>Uploaded Complaint Photo</h3>

                  <img
                    src={getImageUrl(photo)}
                    alt="Uploaded complaint"
                    className="tracking-complaint-image"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                </div>

              )}

              {/* STATUS PROGRESS */}

              <div className="tracking-progress-section">

                <h3>Complaint Progress</h3>

                <div className="progress-timeline">

                  {[
                    "Submitted",
                    "Under Review",
                    "Assigned",
                    "In Progress",
                    "Resolved"
                  ].map((step, index) => (

                    <div
                      key={step}
                      className={`progress-step ${
                        index <= currentStep ? "completed" : ""
                      }`}
                    >

                      <div className="progress-circle">
                        {index < currentStep ? "✓" : index + 1}
                      </div>

                      <span>{step}</span>

                    </div>

                  ))}

                </div>

                <p className="current-status-message">
                  <strong>Current Status:</strong> {status}
                </p>

                <p>{getStatusMessage(status)}</p>

              </div>

              {/* SUGGESTED SOLUTIONS */}

              <div className="suggested-solutions-section">

                <h3>💡 Suggested Solutions</h3>

                <p>
                  Based on your complaint, here are some
                  recommended actions:
                </p>

                <ul>
                  {solutions.map((solution, index) => (
                    <li key={index}>
                      {solution}
                    </li>
                  ))}
                </ul>

              </div>

              {/* VOICE ASSISTANT INFORMATION */}

              <div className="tracking-voice-info">

                <p>
                  🔊 Voice assistance is available in Telugu,
                  Hindi and English.
                </p>

              </div>

            </div>

          )}

          {/* NO RESULT */}

          {!complaintData && !loading && (

            <div className="tracking-help-card">

              <h3>How to Track Your Complaint</h3>

              <ol>
                <li>Submit your complaint through the Report Complaint page.</li>
                <li>Save the Reference ID displayed after submission.</li>
                <li>Enter your Reference ID in the tracking box.</li>
                <li>Click Track Complaint to view its current status.</li>
              </ol>

            </div>

          )}

        </div>

      </section>

      {/* VOICE ASSISTANT COMPONENT */}

      <VoiceAssistant />

    </div>
  );
}

export default ComplaintTracking;
