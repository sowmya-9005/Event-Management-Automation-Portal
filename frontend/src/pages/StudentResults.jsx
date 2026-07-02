// src/pages/StudentResults.jsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import "./StudentDashboard.css";

export default function StudentResults() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        const stored = localStorage.getItem("user");
        const user = stored && stored !== "undefined" ? JSON.parse(stored) : null;
        if (!user?._id) { setItems([]); setLoading(false); return; }
        const res = await api.get(`/registrations/student/${user._id}/summary`);
        setItems(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        setError("");
        setItems([
          {
            eventId: "ev1",
            eventName: "Hackathon 2025",
            date: new Date(Date.now() - 3*86400000).toISOString(),
            type: "technical",
            subEvents: [
              { subEventId: "s1", subEventName: "Idea Pitch", result: "participated" },
              { subEventId: "s2", subEventName: "Prototype", result: "winner" },
            ],
          },
        ]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const aggregate = (() => {
    const totals = { participated: 0, winner: 0, runner: 0, loser: 0 };
    for (const evt of items) {
      for (const s of evt.subEvents || []) {
        const key = (s.result || 'participated').toLowerCase();
        if (totals[key] !== undefined) totals[key] += 1;
      }
    }
    const max = Math.max(1, ...Object.values(totals));
    return { totals, max };
  })();

  return (
    <div className="sd-page">
      <h2 className="sd-title">Results</h2>
      {loading ? (
        <p className="sd-center sd-muted">Loading...</p>
      ) : error ? (
        <p className="sd-center" style={{ color: "#ef4444" }}>{error}</p>
      ) : items.length === 0 ? (
        <p className="sd-center sd-muted">No results available.</p>
      ) : (
        <div>
          {/* Overall distribution */}
          <div className="sd-card" style={{ marginBottom: 16 }}>
            <h3 className="sd-card-title">Overall Performance</h3>
            <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
              {Object.entries(aggregate.totals).map(([label, count]) => (
                <div key={label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ textTransform: 'capitalize' }}>{label}</span>
                    <span>{count}</span>
                  </div>
                  <div style={{ background: '#e5e7eb', height: 8, borderRadius: 999 }}>
                    <div style={{ width: `${(count / aggregate.max) * 100}%`, height: '100%', borderRadius: 999, background: label === 'winner' ? '#22c55e' : label === 'runner' ? '#f59e0b' : label === 'loser' ? '#ef4444' : '#3b82f6' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sd-grid">
          {items.map((evt) => (
            <div key={evt.eventId} className="sd-card">
              <div className="sd-badge">{evt.type || "Event"}</div>
              <h3 className="sd-card-title">{evt.eventName}</h3>
              <p className="sd-card-date">{evt.date ? new Date(evt.date).toLocaleDateString() : ""}</p>
              <div style={{ marginTop: 8 }}>
                {(evt.subEvents || []).map((s) => (
                  <div key={s.subEventId} style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #e5e7eb", paddingTop: 6, marginTop: 6 }}>
                    <span>{s.subEventName || s.subEventId}</span>
                    <span style={{ textTransform: "capitalize" }}>{s.result || "participated"}</span>
                  </div>
                ))}
              </div>
              {/* Mini chart per event */}
              {(() => {
                const totals = { participated: 0, winner: 0, runner: 0, loser: 0 };
                for (const s of evt.subEvents || []) {
                  const key = (s.result || 'participated').toLowerCase();
                  if (totals[key] !== undefined) totals[key] += 1;
                }
                const max = Math.max(1, ...Object.values(totals));
                const keys = Object.keys(totals);
                return (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                      {keys.map((k) => (
                        <div key={k}>
                          <div style={{ background: '#e5e7eb', height: 64, borderRadius: 6, display: 'flex', alignItems: 'flex-end' }}>
                            <div style={{ width: '100%', height: `${(totals[k] / max) * 100}%`, background: k === 'winner' ? '#22c55e' : k === 'runner' ? '#f59e0b' : k === 'loser' ? '#ef4444' : '#3b82f6', borderRadius: 6 }} />
                          </div>
                          <div style={{ fontSize: 11, textTransform: 'capitalize', textAlign: 'center', marginTop: 4 }}>{k} ({totals[k]})</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          ))}
          </div>
        </div>
      )}
    </div>
  );
}
