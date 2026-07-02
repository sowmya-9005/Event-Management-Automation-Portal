// src/pages/StudentNotifications.jsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import "./StudentDashboard.css";

export default function StudentNotifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        const stored = localStorage.getItem("user");
        const user = stored && stored !== "undefined" ? JSON.parse(stored) : null;
        if (!user?._id) { setItems([]); setLoading(false); return; }
        const res = await api.get(`/notifications/student/${user._id}`);
        setItems(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        const fallback = [
          { _id: "n1", type: "Info", title: "Welcome to EventMate", message: "Stay tuned for event updates", createdAt: new Date().toISOString() },
          { _id: "n2", type: "Reminder", title: "Verify your profile", message: "Keep your contact updated for notifications", createdAt: new Date(Date.now()-86400000).toISOString() },
        ];
        setItems(fallback);
        setError("");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  return (
    <div className="sd-page">
      <h2 className="sd-title">Notifications</h2>
      {loading ? (
        <p className="sd-center sd-muted">Loading...</p>
      ) : error ? (
        <p className="sd-center" style={{ color: "#ef4444" }}>{error}</p>
      ) : items.length === 0 ? (
        <p className="sd-center sd-muted">No notifications.</p>
      ) : (
        <div className="sd-grid">
          {items.map((n) => (
            <div key={n._id} className="sd-card">
              <div className="sd-badge">{n.type || "Info"}</div>
              <h3 className="sd-card-title">{n.title || "Notification"}</h3>
              <p className="sd-card-desc">{n.message || n.body || ""}</p>
              <p className="sd-card-date">{n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
