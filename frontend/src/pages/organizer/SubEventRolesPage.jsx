// src/pages/organizer/SubEventRolesPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import "../Events.css";
import "./CreateSubEventPage.css";

export default function SubEventRolesPage() {
  const { subId } = useParams();
  const navigate = useNavigate();
  const [sub, setSub] = useState(null);
  const [roles, setRoles] = useState([]);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/subevents/${subId}/roles`);
        setSub(res.data?.subEvent || null);
        setRoles(res.data?.roles || []);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [subId]);

  const onAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setSaving(true);
      const res = await api.post(`/subevents/${subId}/roles`, { name });
      setRoles(res.data?.roles || []);
      setName("");
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="org-center org-text-muted">Loading...</div>;
  if (error) return <div className="org-center" style={{ color: "#ef4444" }}>{error}</div>;

  return (
    <div className="subevent-page" style={{ alignItems: "flex-start" }}>
      <div className="subevent-card" style={{ width: "100%", maxWidth: 760 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <h1 className="subevent-title" style={{ marginBottom: 0 }}>{sub?.name} — Manage Roles</h1>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-secondary" onClick={() => navigate(-1)}>Back</button>
            <button className="btn btn-primary" onClick={() => navigate(`/organizer/events/${sub?.event}/subevents`)}>View Sub-Events</button>
          </div>
        </div>

        <form onSubmit={onAdd} className="subevent-form" style={{ marginTop: 12 }}>
          <div className="form-group">
            <label className="form-label">Add Role/Category</label>
            <input
              className="form-input"
              placeholder="e.g., Dual, Classical, Western"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Adding..." : "Add"}</button>
          </div>
        </form>

        <div style={{ marginTop: 16 }}>
          <h3 className="approved-card-title" style={{ fontSize: 18 }}>Existing Roles</h3>
          {roles.length === 0 ? (
            <div className="org-text-muted">No roles added yet.</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12, marginTop: 8 }}>
              {roles.map((r) => (
                <div key={r._id} className="approved-card" style={{ padding: 12 }}>
                  <div className="approved-card-title" style={{ fontSize: 16 }}>{r.name}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
