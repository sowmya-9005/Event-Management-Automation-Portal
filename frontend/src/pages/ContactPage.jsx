// src/pages/ContactPage.jsx
import React, { useState } from "react";
import "./Events.css";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const onSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    // For now, simple optimistic UI; can wire to backend feedback route if desired
    setTimeout(() => {
      setSending(false);
      setSent(true);
      setForm({ name: "", email: "", message: "" });
    }, 600);
  };

  return (
    <div className="subevent-page" style={{ alignItems: "flex-start" }}>
      <div className="subevent-card" style={{ width: "100%", maxWidth: 720 }}>
        <h1 className="subevent-title">Contact Us</h1>
        <div className="info-banner">Have a question or need support? Send us a message.</div>
        {sent && <div className="info-banner" style={{ color: "#10b981" }}>Message sent. We'll get back to you soon.</div>}
        <form onSubmit={onSubmit} className="subevent-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Name</label>
              <input className="form-input" name="name" value={form.name} onChange={onChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-input" name="email" value={form.email} onChange={onChange} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea className="form-input" name="message" value={form.message} onChange={onChange} rows={6} required />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? "Sending..." : "Send"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
