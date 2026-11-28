
import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchComplaints = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/complaints"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load complaints.");
      }

      setComplaints(result.data || []);
      setMessage("");
    } catch (error) {
      setMessage("Unable to connect to the backend. Please check Flask.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const updateStatus = async (referenceId, newStatus) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/complaints/${encodeURIComponent(referenceId)}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Status update failed.");
      }

      setComplaints((previous) =>
        previous.map((item) =>
          item.reference_id === referenceId
            ? { ...item, status: newStatus }
            : item
        )
      );

      setMessage(`Complaint ${referenceId} updated successfully!`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const pending = complaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const inProgress = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  return (
    <>
      <Navbar />

      <main className="admin-dashboard">

        <div className="admin-header">
          <div>
            <span className="admin-label">NAGRIKVOICE AI</span>
            <h1>Admin Dashboard</h1>
            <p>Manage and monitor citizen complaints.</p>
          </div>

          <button
            className="refresh-button"
            onClick={fetchComplaints}
          >
            ↻ Refresh
          </button>
        </div>

        {/* DASHBOARD STATISTICS */}

        <div className="admin-stats">

          <div className="admin-stat-card total-card">
            <span>Total Complaints</span>
            <h2>{complaints.length}</h2>
            <p>All submitted reports</p>
          </div>

          <div className="admin-stat-card pending-card">
            <span>Pending</span>
            <h2>{pending}</h2>
            <p>Waiting for action</p>
          </div>

          <div className="admin-stat-card progress-card">
            <span>In Progress</span>
            <h2>{inProgress}</h2>
            <p>Currently being handled</p>
          </div>

          <div className="admin-stat-card resolved-card">
            <span>Resolved</span>
            <h2>{resolved}</h2>
            <p>Successfully completed</p>
          </div>

        </div>

        {/* COMPLAINT LIST */}

        <section className="admin-complaints">

          <div className="admin-section-heading">
            <div>
              <h2>Citizen Complaints</h2>
              <p>Review reports and update their progress.</p>
            </div>
          </div>

          {message && (
            <div className="admin-message">
              {message}
            </div>
          )}

          {loading ? (
            <p className="admin-empty">Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <div className="admin-empty">
              <span>📋</span>
              <h3>No Complaints Yet</h3>
              <p>Submitted complaints will appear here.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Reference ID</th>
                    <th>Complaint</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Location</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {complaints.map((item) => (
                    <tr key={item.reference_id}>
                      <td className="reference-cell">
                        {item.reference_id}
                      </td>

                      <td className="complaint-cell">
                        {item.complaint}
                      </td>

                      <td>
                        {item.category || "General"}
                      </td>

                      <td>
                        {item.priority || "Not set"}
                      </td>

                      <td>
                        {item.address || "Not provided"}
                      </td>

                      <td>
                        <select
                          className={`admin-status ${item.status
                            ?.toLowerCase()
                            .replace(" ", "-")}`}
                          value={item.status || "Pending"}
                          onChange={(e) =>
                            updateStatus(
                              item.reference_id,
                              e.target.value
                            )
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>

      </main>
    </>
  );
}

export default AdminDashboard;
