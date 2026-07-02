// src/pages/organizer/OrganizerMonitorPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../Events.css";
import "./CreateSubEventPage.css";

export default function OrganizerMonitorPage() {
  const [approved, setApproved] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [subevents, setSubevents] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingCounts, setLoadingCounts] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function getTypeColor(type) {
    const t = (type || "").toLowerCase();
    if (t.includes("workshop")) return { bg: "#10b981", text: "#ffffff" };
    if (t.includes("meeting")) return { bg: "#8b5cf6", text: "#ffffff" };
    if (t.includes("lecture") || t.includes("technical")) return { bg: "#3b82f6", text: "#ffffff" };
    if (t.includes("exam") || t.includes("sports")) return { bg: "#ef4444", text: "#ffffff" };
    if (t.includes("cultural")) return { bg: "#f59e0b", text: "#1f2937" };
    return { bg: "#374151", text: "#e5e7eb" };
  }

  // load approved events once
  useEffect(() => {
    const loadApproved = async () => {
      try {
        const res = await api.get("/events?status=approved");
        setApproved(res.data || []);
        if ((res.data || []).length > 0) {
          setSelectedEventId(res.data[0]._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    loadApproved();
  }, []);

  // load subevents when event changes
  useEffect(() => {
    if (!selectedEventId) return;
    const loadSubs = async () => {
      try {
        setLoadingCounts(true);
        const subs = await api.get(`/events/${selectedEventId}/subevents`);
        setSubevents(subs.data || []);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoadingCounts(false);
      }
    };
    loadSubs();
  }, [selectedEventId]);

  // fetch counts for subevents
  useEffect(() => {
    if (!subevents.length) { setCounts({}); return; }
    let isCancelled = false;
    const loadCounts = async () => {
      try {
        setLoadingCounts(true);
        const results = await Promise.all(
          subevents.map(async (s) => {
            const res = await api.get(`/registrations/subevent/${s._id}`);
            return { id: s._id, count: (res.data || []).length };
          })
        );
        if (!isCancelled) {
          const map = {};
          results.forEach(r => { map[r.id] = r.count; });
          setCounts(map);
        }
      } catch (err) {
        if (!isCancelled) setError(err.response?.data?.message || err.message);
      } finally {
        if (!isCancelled) setLoadingCounts(false);
      }
    };
    loadCounts();
    return () => { isCancelled = true; };
  }, [subevents]);

  const currentEvent = useMemo(() => approved.find(e => e._id === selectedEventId), [approved, selectedEventId]);

  if (loading) return <div className="org-center org-text-muted">Loading...</div>;
  if (error) return <div className="org-center" style={{ color: "#ef4444" }}>{error}</div>;

  return (
    <div className="subevent-page" style={{ alignItems: "flex-start" }}>
      <div className="subevent-card" style={{ width: "100%", maxWidth: 1100 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
          <h1 className="subevent-title" style={{ marginBottom: 0 }}>Monitor Team Participation</h1>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <label className="form-label" style={{ margin: 0 }}>Approved Event</label>
            <select className="form-input" value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
              {approved.map(e => (
                <option key={e._id} value={e._id}>{e.name || e.title}</option>
              ))}
            </select>
            <button className="btn btn-primary" onClick={() => navigate(`/organizer/events/${selectedEventId}/plan`)}>+ Add Sub-Event</button>
            <button className="btn btn-secondary" onClick={() => navigate(`/organizer/events/${selectedEventId}/subevents`)}>View Sub-Events</button>
          </div>
        </div>

        {currentEvent && (
          <div className="org-text-muted" style={{ marginTop: 6 }}>{currentEvent.date}</div>
        )}

        {/* subevents grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16, marginTop: 16 }}>
          {subevents.map((s) => (
            <div
              key={s._id}
              className="approved-card"
              style={{ background: getTypeColor(s.type || s.category).bg, color: getTypeColor(s.type || s.category).text }}
            >
              <div className="approved-card-title" style={{ color: getTypeColor(s.type || s.category).text }}>{s.name}</div>
              <div className="approved-card-meta" style={{ color: getTypeColor(s.type || s.category).text }}>{s.time ? `🕒 ${s.time}` : ''} {s.venue ? `• 📍 ${s.venue}` : ''}</div>
              <div className="approved-card-meta" style={{ color: getTypeColor(s.type || s.category).text }}>{typeof s.registrationFee === 'number' ? `Fee: ₹${s.registrationFee}` : ''} {s.maxTeamSize ? `• Team: ${s.maxTeamSize}` : ''}</div>
              <div className="approved-card-cta" style={{ marginTop: 8, color: getTypeColor(s.type || s.category).text }}>
                {loadingCounts ? 'Loading…' : `Registrations: ${counts[s._id] ?? 0}`}
              </div>
            </div>
          ))}
          {!subevents.length && (
            <div className="org-text-muted">No sub-events for this event.</div>
          )}
        </div>
      </div>
    </div>
  );
}
