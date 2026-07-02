// src/pages/OrganizerDashboard.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import EventTable from "../components/EventTable";
import "./OrganizerDashboard.css";
import "./Events.css";

export default function OrganizerDashboard() {
  const [approvedEvents, setApprovedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const approved = await api.get("/events?status=approved");
        setApprovedEvents(approved.data);
      } catch (err) {
        console.error(err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const handleCreateSubEvent = (parentId) => {
    navigate(`/organizer/events/${parentId}/plan`);
  };

  if (loading) return <p className="org-text-muted org-center">Loading...</p>;

  return (
    <div className="org-page">
      <h1 className="org-title">Organizer Dashboard</h1>

      <h2 className="org-section-title">Approved Events (Click a card to add sub-events)</h2>
      <div className="approved-grid">
        {approvedEvents.map((e) => (
          <div key={e._id} className="approved-card">
            <div className="approved-card-title">{e.name || e.title}</div>
            {e.date && <div className="approved-card-meta">{e.date}</div>}
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button className="btn btn-primary" onClick={() => handleCreateSubEvent(e._id)}>
                Plan sub-events
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate(`/organizer/events/${e._id}/subevents`)}
              >
                View sub-events
              </button>
            </div>
          </div>
        ))}
        {approvedEvents.length === 0 && (
          <div className="org-text-muted">No approved events available.</div>
        )}
      </div>
    </div>
  );
}
