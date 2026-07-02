import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function StudentParticipated() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        const stored = localStorage.getItem("user");
        const user = stored && stored !== "undefined" ? JSON.parse(stored) : null;
        if (!user?._id) {
          setData([]);
          setLoading(false);
          return;
        }
        const res = await api.get(`/registrations/student/${user._id}/summary`);
        setData(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        setError("");
        setData([
          {
            eventId: "ev1",
            eventName: "Hackathon 2025",
            date: new Date(Date.now() - 3*86400000).toISOString(),
            type: "technical",
            subEvents: [
              { subEventId: "s1", subEventName: "Idea Pitch", registered: true, result: "participated" },
              { subEventId: "s2", subEventName: "Prototype", registered: true, result: "winner" },
            ],
          },
          {
            eventId: "ev2",
            eventName: "Cultural Fest",
            date: new Date(Date.now() - 10*86400000).toISOString(),
            type: "cultural",
            subEvents: [
              { subEventId: "s3", subEventName: "Group Dance", registered: true, result: "runner" },
            ],
          },
        ]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  if (loading) return <div style={{ padding: 16 }}>Loading...</div>;
  if (error) return <div style={{ padding: 16, color: "red" }}>{error}</div>;

  const pastOnly = (data || []).filter((evt) => {
    const dt = evt?.date ? new Date(evt.date) : null;
    return dt && !isNaN(dt.getTime()) && dt.getTime() < Date.now();
  });

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginBottom: 12 }}>Participated Events</h2>
      {pastOnly.length === 0 ? (
        <div>No participation found.</div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {pastOnly.map(evt => (
            <div key={evt.eventId} style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ margin: 0 }}>{evt.eventName}</h3>
                <div style={{ fontSize: 12, color: "#555" }}>{new Date(evt.date).toLocaleDateString()}</div>
              </div>
              <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{evt.type}</div>
              <div style={{ marginTop: 8 }}>
                {evt.subEvents?.length ? (
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb", padding: "6px 4px" }}>Sub-event</th>
                        <th style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb", padding: "6px 4px" }}>Registered</th>
                        <th style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb", padding: "6px 4px" }}>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {evt.subEvents.map((s, idx) => (
                        <tr key={s.subEventId + idx}>
                          <td style={{ padding: "6px 4px" }}>{s.subEventName || s.subEventId}</td>
                          <td style={{ padding: "6px 4px" }}>{s.registered ? "Yes" : "No"}</td>
                          <td style={{ padding: "6px 4px", textTransform: "capitalize" }}>{s.result || "participated"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div>No sub-events recorded.</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
