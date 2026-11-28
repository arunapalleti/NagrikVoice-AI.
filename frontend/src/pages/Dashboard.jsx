
import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./Dashboard.css";
const API_URL = "https://nagrikvoice-ai-backend.onrender.com";

const STATUSES = [
  "Pending",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved"
];

function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [message, setMessage] = useState("");

  // ------------------------------------
  // FETCH ALL COMPLAINTS
  // ------------------------------------

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/complaints`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch complaints.");
      }

      const result = await response.json();

      const complaintData = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
        ? result.data
        : [];

      setComplaints(complaintData);

    } catch (error) {
      console.error("Error fetching complaints:", error);

      setError(
        "Unable to load complaints. Please check whether the backend is running."
      );

      setComplaints([]);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // ------------------------------------
  // UPDATE COMPLAINT STATUS
  // ------------------------------------

  const updateStatus = async (referenceId, newStatus) => {
    if (!referenceId) {
      setMessage("Complaint Reference ID is missing.");
      return;
    }

    try {
      setUpdatingId(referenceId);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/complaints/${encodeURIComponent(referenceId)}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to update complaint status."
        );
      }

      setMessage(
        `Complaint ${referenceId} updated to ${newStatus}.`
      );

      await fetchComplaints();

    } catch (error) {
      console.error("Status update error:", error);
      setMessage(error.message);

    } finally {
      setUpdatingId("");
    }
  };

  // ------------------------------------
  // DELETE COMPLAINT
  // ------------------------------------

  const deleteComplaint = async (referenceId) => {
    if (!referenceId) {
      setMessage("Complaint Reference ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete complaint ${referenceId}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(referenceId);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/complaints/${encodeURIComponent(referenceId)}`,
        {
          method: "DELETE"
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to delete complaint."
        );
      }

      setMessage(
        `Complaint ${referenceId} deleted successfully.`
      );

      await fetchComplaints();

    } catch (error) {
      console.error("Delete complaint error:", error);
      setMessage(error.message);

    } finally {
      setDeletingId("");
    }
  };

  // ------------------------------------
  // COMPLAINT STATISTICS
  // ------------------------------------

  const pending = complaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const underReview = complaints.filter(
    (item) => item.status === "Under Review"
  ).length;

  const assigned = complaints.filter(
    (item) => item.status === "Assigned"
  ).length;

  const inProgress = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  // ------------------------------------
  // IMAGE URL
  // ------------------------------------

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "";

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    return `${API_URL}${
      imageUrl.startsWith("/") ? "" : "/"
    }${imageUrl}`;
  };

  // ------------------------------------
  // NORMALIZE STATUS CLASS
  // ------------------------------------

  const getStatusClass = (status) => {
    return (status || "Pending")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  // ------------------------------------
  // UI
  // ------------------------------------

  return (
    <>
      <Navbar />

      <div className="dashboard-container">

        {/* DASHBOARD HEADING */}

        <div className="dashboard-heading">

          <div>
            <h1>Citizen Dashboard</h1>

            <p>
              Track and manage all submitted civic complaints.
            </p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={fetchComplaints}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>

        </div>

        {/* DASHBOARD MESSAGE */}

        {message && (
          <div className="dashboard-message" role="status">
            {message}
          </div>
        )}

        {/* STATISTICS */}

        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h3>Total Complaints</h3>
            <h2>{complaints.length}</h2>
          </div>

          <div className="dashboard-card pending">
            <h3>Pending</h3>
            <h2>{pending}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Under Review</h3>
            <h2>{underReview}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Assigned</h3>
            <h2>{assigned}</h2>
          </div>

          <div className="dashboard-card progress">
            <h3>In Progress</h3>
            <h2>{inProgress}</h2>
          </div>

          <div className="dashboard-card resolved">
            <h3>Resolved</h3>
            <h2>{resolved}</h2>
          </div>

        </div>

        {/* COMPLAINT TRACKING */}

        <div className="tracking-section">

          <h2>Complaint Management</h2>

          <p>
            View all complaints, update their status and delete complaints when necessary.
          </p>

          {loading ? (

            <div className="dashboard-message">
              <p>Loading complaints...</p>
            </div>

          ) : error ? (

            <div className="dashboard-error">
              {error}
            </div>

          ) : complaints.length === 0 ? (

            <div className="dashboard-message">
              <h3>No Complaints Found</h3>

              <p>
                Submit your first complaint to start tracking civic issues!
              </p>
            </div>

          ) : (

            <div className="complaint-list">

              {complaints.map((item, index) => {

                const referenceId =
                  item.reference_id || item.referenceId;

                const status = item.status || "Pending";

                const image =
                  item.image_url ||
                  item.photo ||
                  item.image ||
                  "";

                const description =
                  item.complaint ||
                  item.description ||
                  item.complaint_text ||
                  "No description available";

                return (

                  <div
                    className="complaint-item"
                    key={referenceId || item.id || index}
                  >

                    {/* COMPLAINT HEADER */}

                    <div className="complaint-header">

                      <div>

                        <h3>
                          Complaint #{referenceId || item.id}
                        </h3>

                        <p>
                          <strong>Category:</strong>{" "}
                          {item.category || "Not specified"}
                        </p>

                        <p>
                          <strong>Priority:</strong>{" "}
                          {item.priority || "Not specified"}
                        </p>

                      </div>

                      <span
                        className={`status ${getStatusClass(status)}`}
                      >
                        {status}
                      </span>

                    </div>

                    {/* DESCRIPTION */}

                    <p>
                      <strong>Description:</strong>{" "}
                      {description}
                    </p>

                    {/* LANGUAGE */}

                    <p>
                      <strong>Language:</strong>{" "}
                      {item.language || "Not specified"}
                    </p>

                    {/* LOCATION */}

                    <p>
                      <strong>Location:</strong>{" "}
                      {item.address || "Not provided"}
                    </p>

                    {/* DATE */}

                    <p>
                      <strong>Submitted Date:</strong>{" "}
                      {item.created_at || "Not available"}
                    </p>

                    {/* PHOTO */}

                    {image ? (

                      <div className="dashboard-photo">

                        <h4>Uploaded Complaint Photo</h4>

                        <img
                          src={getImageUrl(image)}
                          alt={`Complaint ${referenceId || item.id}`}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />

                      </div>

                    ) : (

                      <p>No photo uploaded for this complaint.</p>

                    )}

                    {/* STATUS UPDATE */}

                    <div className="complaint-admin-actions">

                      <div className="status-update-group">

                        <label htmlFor={`status-${referenceId}`}>
                          Update Complaint Status
                        </label>

                        <select
                          id={`status-${referenceId}`}
                          value={status}
                          onChange={(event) =>
                            updateStatus(
                              referenceId,
                              event.target.value
                            )
                          }
                          disabled={
                            updatingId === referenceId ||
                            deletingId === referenceId
                          }
                        >

                          {STATUSES.map((option) => (

                            <option
                              key={option}
                              value={option}
                            >
                              {option}
                            </option>

                          ))}

                        </select>

                        {updatingId === referenceId && (
                          <span>Updating...</span>
                        )}

                      </div>

                      {/* DELETE BUTTON */}

                      <button
                        type="button"
                        className="delete-complaint-button"
                        onClick={() =>
                          deleteComplaint(referenceId)
                        }
                        disabled={
                          deletingId === referenceId ||
                          updatingId === referenceId
                        }
                      >
                        {deletingId === referenceId
                          ? "Deleting..."
                          : "🗑 Delete Complaint"}
                      </button>

                    </div>

                    {/* TRACKING PROGRESS */}

                    <div className="tracking-progress">

                      {[
                        "Submitted",
                        "In Progress",
                        "Resolved"
                      ].map((step, stepIndex) => {

                        const active =
                          stepIndex === 0 ||
                          (stepIndex === 1 &&
                            [
                              "Under Review",
                              "Assigned",
                              "In Progress",
                              "Resolved"
                            ].includes(status)) ||
                          (stepIndex === 2 &&
                            status === "Resolved");

                        return (

                          <div
                            key={step}
                            className={
                              active ? "step active" : "step"
                            }
                          >

                            <span>{stepIndex + 1}</span>

                            {step}

                          </div>

                        );

                      })}

                    </div>

                  </div>

                );

              })}

            </div>

          )}

        </div>

      </div>
    </>
  );
}

export default Dashboard;

