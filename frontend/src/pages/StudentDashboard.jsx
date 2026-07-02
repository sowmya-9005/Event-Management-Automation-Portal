// src/pages/StudentDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./StudentDashboard.css";
import api from "../api/axios";

export default function StudentDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await api.get(`/events`, { params: { status: "approved" } });
        setEvents(Array.isArray(data) ? data : (data?.events || []));
      } catch (e) {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="sd-page">
      <h2 className="sd-title">Upcoming Events</h2>

      {loading ? (
        <p className="sd-center sd-muted">Loading events...</p>
      ) : events.length === 0 ? (
        <p className="sd-center sd-muted">No events found.</p>
      ) : (
        <div className="sd-grid">
          {events.map((event) => (
            <div
              key={event._id || event.id}
              className="sd-card"
              onClick={() => navigate(`/events/${event._id || event.id}`, { state: { event } })}
            >
              <div className="sd-badge">{event.type || "Event"}</div>
              <h3 className="sd-card-title">{event.name}</h3>
              {event.date && <p className="sd-card-date">📅 {event.date}</p>}
              <p className="sd-card-desc">{event.description}</p>
              <p className="sd-card-cta">Click to view sub-events & register →</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
