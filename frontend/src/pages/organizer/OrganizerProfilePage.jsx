// src/pages/organizer/OrganizerProfilePage.jsx
import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "../../Faculty/FacultyProfile.css";

export default function OrganizerProfilePage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", organization: "", avatarUrl: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/users/me");
        setForm({
          name: res.data?.name || "",
          email: res.data?.email || "",
          phone: res.data?.phone || "",
          organization: res.data?.organization || "",
          avatarUrl: res.data?.avatarUrl || "",
        });
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setError("");
      const fd = new FormData();
      // Reuse existing upload endpoint (field name: 'qr') as a generic image uploader
      fd.append("qr", file);
      const up = await api.post("/uploads/qr", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setForm((f) => ({ ...f, avatarUrl: up.data?.url || f.avatarUrl }));
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const res = await api.put("/users/me", {
        name: form.name,
        phone: form.phone,
        organization: form.organization,
        avatarUrl: form.avatarUrl,
      });
      setSuccess("Profile updated successfully");
      try {
        const u = JSON.parse(localStorage.getItem("user"));
        if (u) {
          const merged = { ...u, name: res.data?.name || u.name, email: res.data?.email || u.email };
          localStorage.setItem("user", JSON.stringify(merged));
        }
      } catch {}
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="faculty-profile">
        <div className="profile-card" style={{ textAlign: "center", padding: "60px" }}>
          <div className="loading-spinner"></div>
          <p style={{ color: "#64748b", marginTop: "16px" }}>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="faculty-profile">
      <h2>Organizer Profile</h2>

      {success && (
        <div className="success-message">{success}</div>
      )}

      <div className="profile-card">
        {/* Header */}
        <div className="profile-header">
          <div className="profile-image-container">
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt="Profile" className="profile-image" />
            ) : (
              <img src="/faculty-avatar.png" alt="Profile" className="profile-image" />
            )}
            <label className="profile-image-upload" title="Change photo" htmlFor="avatarUpload">📷</label>
            <input id="avatarUpload" type="file" accept="image/*" onChange={onUpload} style={{ display: "none" }} />
          </div>
          <div className="profile-basic-info">
            <h3>{form.name || "Organizer"}</h3>
            <p>{form.organization || "Organization"}</p>
            <p style={{ fontSize: "0.95rem", color: "#94a3b8", marginTop: "8px" }}>{form.email}</p>
          </div>
        </div>

        {/* Form */}
        {error && <div style={{ color: "#ef4444", marginBottom: 12 }}>{error}</div>}
        <form onSubmit={onSave}>
          <div className="profile-form" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={onChange} placeholder="Enter your full name" autoComplete="name" required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" value={form.email} readOnly type="email" autoComplete="email" />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input name="phone" value={form.phone} onChange={onChange} placeholder="Enter phone number" type="tel" inputMode="numeric" autoComplete="tel" />
            </div>
            <div className="form-group">
              <label>Organization</label>
              <input name="organization" value={form.organization} onChange={onChange} placeholder="Enter organization" autoComplete="organization" />
            </div>

            <div className="form-group full-width" style={{ gridColumn: "1 / -1" }}>
              <label>Avatar URL</label>
              <input name="avatarUrl" value={form.avatarUrl} onChange={onChange} placeholder="https://..." />
              {form.avatarUrl && (
                <div style={{ marginTop: 8 }}>
                  <img src={form.avatarUrl} alt="Avatar" style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid #e2e8f0" }} />
                </div>
              )}
            </div>

            <div className="btn-group" style={{ gridColumn: "1 / -1" }}>
              <button type="submit" className="update-btn" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
              <button type="button" className="cancel-btn" onClick={() => navigate(-1)}>Back</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
