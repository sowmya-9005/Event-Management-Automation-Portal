// src/pages/organizer/SubEventListPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import "../Events.css";
import "./CreateSubEventPage.css"; // reuse card/input styles

export default function SubEventListPage() {
  const { id } = useParams(); // parent event id
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [eventRes, subsRes] = await Promise.all([
          api.get(`/events/${id}`),
          api.get(`/events/${id}/subevents`),
        ]);
        setEvent(eventRes.data);
        setSubs(subsRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <div className="org-center org-text-muted">Loading...</div>;
  if (error) return <div className="org-center" style={{ color: "#ef4444" }}>{error}</div>;

  return (
    <div className="subevent-page" style={{ alignItems: "flex-start" }}>
      <div className="subevent-card" style={{ width: "100%", maxWidth: 960 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <h1 className="subevent-title" style={{ marginBottom: 0 }}>
            {event?.name || event?.title} — Sub-Events
          </h1>
          <button className="btn btn-primary" onClick={() => navigate(`/organizer/events/${id}/plan`)}>+ Add Sub-Event</button>
        </div>

        {subs.length === 0 ? (
          <div className="org-text-muted" style={{ marginTop: 12 }}>No sub-events yet.</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16, marginTop: 16 }}>
            {subs.map((s) => (
              <div key={s._id} className="approved-card" style={{ background: "#1f2937" }}>
                <div className="approved-card-title">{s.name}</div>
                <div className="approved-card-meta">
                  {s.time ? `🕒 ${s.time}` : ""} {s.venue ? ` • 📍 ${s.venue}` : ""}
                </div>
                <div className="approved-card-meta">
                  {typeof s.registrationFee === "number" ? `Fee: ₹${s.registrationFee}` : ""}
                  {s.maxTeamSize ? ` • Team: ${s.maxTeamSize}` : ""}
                </div>
                {s.paymentQrUrl && (
                  <div className="qr-preview" style={{ marginTop: 8 }}>
                    <img src={s.paymentQrUrl} alt="QR" />
                    <span>Payment QR</span>
                  </div>
                )}
                <div className="approved-card-cta" style={{ marginTop: 10, display: "flex", gap: 8 }}>
                  <button className="btn btn-secondary" onClick={() => navigate(`/organizer/subevents/${s._id}/roles`)}>
                    Manage Roles
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
