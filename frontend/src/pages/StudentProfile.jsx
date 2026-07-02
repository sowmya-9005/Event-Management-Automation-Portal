// src/pages/StudentProfile.jsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import "../Faculty/FacultyProfile.css";

export default function StudentProfile() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", department: "", avatarUrl: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const me = await api.get("/users/me");
        setForm({
          name: me.data?.name || "",
          email: me.data?.email || "",
          phone: me.data?.phone || "",
          department: me.data?.department || "",
          avatarUrl: me.data?.avatarUrl || "",
        });
      } catch (e) {
        try {
          const stored = localStorage.getItem("user");
          const u = stored && stored !== "undefined" ? JSON.parse(stored) : null;
          if (u) {
            setForm({
              name: u.name || "",
              email: u.email || "",
              phone: u.phone || "",
              department: u.department || "",
              avatarUrl: u.avatarUrl || "",
            });
            setError("");
          } else {
            setError(e.response?.data?.message || e.message);
          }
        } catch {
          setError(e.response?.data?.message || e.message);
        }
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
      // Reuse uploads endpoint as generic image uploader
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
        department: form.department,
        avatarUrl: form.avatarUrl,
      });
      setSuccess("Profile updated");
      try {
        const stored = localStorage.getItem("user");
        const u = stored && stored !== "undefined" ? JSON.parse(stored) : null;
        if (u) {
          const merged = { ...u, name: res.data?.name || u.name, email: res.data?.email || u.email };
          localStorage.setItem("user", JSON.stringify(merged));
        }
      } catch {}
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="faculty-profile">
        <div className="profile-card" style={{ textAlign: "center", padding: "60px" }}>
          <div className="loading-spinner"></div>
          <p style={{ color: "#64748b", marginTop: 16 }}>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="faculty-profile">
      <div className="profile-header">
        <h1>Student Profile</h1>
        {success && <div className="message success">{success}</div>}
        {error && <div className="message error">{error}</div>}
      </div>

      <div className="profile-content">
        <div className="profile-image-section">
          <div className="image-container">
            <img 
              src={form.avatarUrl || "/default-avatar.png"}
              alt="Profile"
              className="profile-image"
            />
            <input id="studentAvatar" type="file" accept="image/*" onChange={onUpload} className="image-upload-input" />
            <label htmlFor="studentAvatar" className="image-upload-label">Change Photo</label>
          </div>
        </div>

        <form onSubmit={onSave} className="profile-form">
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input id="name" name="name" value={form.name} onChange={onChange} placeholder="Enter your full name" autoComplete="name" required />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input id="email" name="email" value={form.email} readOnly type="email" autoComplete="email" />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" value={form.phone} onChange={onChange} placeholder="Enter phone number" type="tel" inputMode="numeric" autoComplete="tel" />
          </div>

          <div className="form-group">
            <label htmlFor="department">Department</label>
            <input id="department" name="department" value={form.department} onChange={onChange} placeholder="Enter department" autoComplete="organization" />
          </div>

          <div className="form-group" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="avatarUrl">Avatar URL</label>
            <input id="avatarUrl" name="avatarUrl" value={form.avatarUrl} onChange={onChange} placeholder="https://..." />
          </div>

          <button type="submit" disabled={saving} className="submit-btn">
            {saving ? 'Updating...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
