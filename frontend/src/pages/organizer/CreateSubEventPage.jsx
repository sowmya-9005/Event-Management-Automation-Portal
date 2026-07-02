// src/pages/organizer/CreateSubEventPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import "./CreateSubEventPage.css";
import "../Events.css";

export default function CreateSubEventPage() {
  const navigate = useNavigate();
  const { id, category } = useParams();

  const [form, setForm] = useState({
    name: "",
    registrationFee: "",
    registrationDeadline: "",
    maxTeamSize: "",
    time: "",
    venue: "",
    paymentQrUrl: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [event, setEvent] = useState(null);
  const [eventError, setEventError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // Load parent event to show on top of the form
  useEffect(() => {
    const loadEvent = async () => {
      try {
        const res = await api.get(`/events/${id}`);
        setEvent(res.data || null);
      } catch (err) {
        setEventError(err.response?.data?.message || err.message);
      }
    };
    if (id) loadEvent();
  }, [id]);

  const handleQrUpload = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    // Basic validation: type and size (<= 2MB)
    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowed.includes(file.type)) {
      alert("Please upload a PNG/JPG/WebP image for the QR code.");
      input.value = "";
      setForm((f) => ({ ...f, paymentQrUrl: "" }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("QR image must be 2MB or smaller.");
      input.value = "";
      setForm((f) => ({ ...f, paymentQrUrl: "" }));
      return;
    }

    // Dimension and aspect ratio validation before upload
    const url = URL.createObjectURL(file);
    try {
      const dims = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.width, h: img.height });
        img.onerror = reject;
        img.src = url;
      });
      URL.revokeObjectURL(url);
      const { w, h } = dims || {};
      if (!w || !h) throw new Error("Invalid image dimensions");
      if (w < 300 || h < 300) {
        alert("QR image must be at least 300x300 pixels.");
        input.value = "";
        setForm((f) => ({ ...f, paymentQrUrl: "" }));
        return;
      }
      const ratio = w / h;
      if (ratio < 0.8 || ratio > 1.25) {
        alert("QR image should be approximately square.");
        input.value = "";
        setForm((f) => ({ ...f, paymentQrUrl: "" }));
        return;
      }
    } catch (dimErr) {
      URL.revokeObjectURL(url);
      alert("Could not read image. Please try another file.");
      input.value = "";
      setForm((f) => ({ ...f, paymentQrUrl: "" }));
      return;
    }

    setUploading(true);
    try {
      const data = new FormData();
      data.append("qr", file);
      const res = await api.post("/uploads/qr", data);
      if (res.data?.url) {
        setForm((f) => ({ ...f, paymentQrUrl: res.data.url }));
      } else {
        alert("Upload failed: no URL returned");
        input.value = "";
        setForm((f) => ({ ...f, paymentQrUrl: "" }));
      }
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "QR upload failed");
      input.value = "";
      setForm((f) => ({ ...f, paymentQrUrl: "" }));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/events/${id}/subevents`, {
        name: form.name,
        category,
        registrationFee: form.registrationFee ? Number(form.registrationFee) : undefined,
        registrationDeadline: form.registrationDeadline || undefined,
        maxTeamSize: form.maxTeamSize ? Number(form.maxTeamSize) : undefined,
        time: form.time || undefined,
        venue: form.venue || undefined,
        paymentQrUrl: form.paymentQrUrl || undefined,
      });
      alert("Sub-event created successfully");
      navigate(`/dashboard/organizer`);
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Failed to create sub-event");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="subevent-page">
      <div className="subevent-card">
        {/* Parent event context */}
        {event && (
          <div className="info-banner" style={{ marginBottom: 10 }}>
            Registering sub-event under:
            <strong> {event.name || event.title || "Event"}</strong>
            {event.date ? ` • ${event.date}` : ""}
          </div>
        )}
        {eventError && (
          <div className="info-banner" style={{ marginBottom: 10, background: "#3f1d1d" }}>
            {eventError}
          </div>
        )}
        <h1 className="subevent-title">Add {category?.toUpperCase()} Sub-Event</h1>
        <form onSubmit={handleSubmit} className="subevent-form">
          <div className="form-group">
            <label className="form-label">Sub-Event Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Registration Fee</label>
              <input
                type="number"
                name="registrationFee"
                value={form.registrationFee}
                onChange={handleChange}
                min="0"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Max Team Size</label>
              <input
                type="number"
                name="maxTeamSize"
                value={form.maxTeamSize}
                onChange={handleChange}
                min="1"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Registration Deadline</label>
            <input
              type="datetime-local"
              name="registrationDeadline"
              value={form.registrationDeadline}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Time (optional)</label>
              <input
                type="text"
                name="time"
                value={form.time}
                onChange={handleChange}
                placeholder="e.g. 10:00 AM"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Venue (optional)</label>
              <input
                type="text"
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder="e.g. Auditorium"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Payment QR Code Image</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleQrUpload}
                className="form-input"
                style={{ maxWidth: 360 }}
              />
              {form.paymentQrUrl && (
                <div className="qr-preview" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img
                    src={form.paymentQrUrl}
                    alt="Payment QR"
                    style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 8, border: '1px solid #374151' }}
                  />
                  <span className="upload-hint">Preview</span>
                </div>
              )}
            </div>
            <div className="upload-hint">PNG/JPG/WebP up to 2MB</div>
            {uploading && <div className="uploading">Uploading...</div>}
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? "Saving..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
