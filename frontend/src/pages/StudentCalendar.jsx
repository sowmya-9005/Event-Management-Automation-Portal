// src/pages/StudentCalendar.jsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import "./StudentDashboard.css";

export default function StudentCalendar() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        const { data } = await api.get("/events", { params: { status: "approved" } });
        const list = Array.isArray(data) ? data : (data?.events || []);
        setItems(list);
      } catch (e) {
        setItems([
          { _id: "e1", name: "Hackathon 2025", type: "technical", date: new Date(Date.now()+3*86400000).toISOString(), description: "24h coding" },
          { _id: "e2", name: "Cultural Fest", type: "cultural", date: new Date(Date.now()+7*86400000).toISOString(), description: "Dance & Music" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  return (
    <div className="sd-page">
      <h2 className="sd-title">Calendar</h2>
      {loading ? (
        <p className="sd-center sd-muted">Loading...</p>
      ) : (
        <div className="sd-grid">
          {items.map((e) => (
            <div key={e._id} className="sd-card">
              <div className="sd-badge">{e.type || "Event"}</div>
              <h3 className="sd-card-title">{e.name || e.title}</h3>
              <p className="sd-card-date">{e.date ? new Date(e.date).toLocaleString() : ""}</p>
              <p className="sd-card-desc">{e.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
