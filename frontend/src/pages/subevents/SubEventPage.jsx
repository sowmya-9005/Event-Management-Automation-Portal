// src/pages/subevents/SubEventPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./StudentSubEvents.css";
import { launchRazorpayCheckout } from "../../utils/razorpay";
import api from "../../api/axios";

export default function SubEventPage() {
  const { state } = useLocation();
  const event = state?.event;
  const navigate = useNavigate();

  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registered, setRegistered] = useState({}); // map subId -> true
  const [subscribed, setSubscribed] = useState({}); // map subId -> true
  const [fb, setFb] = useState({ rating: 0, text: "" });
  const [toast, setToast] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [currentSub, setCurrentSub] = useState(null);
  const [formData, setFormData] = useState({ name: "", section: "", year: "", dob: "", email: "", contact: "" });

  const auth = useMemo(() => {
    const u = (() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } })();
    const token = localStorage.getItem("token") || u?.token;
    return { user: u, token };
  }, []);

  useEffect(() => {
    if (!event) return;
    const fetchSubs = async () => {
      try {
        const { data } = await api.get(`/events/${event._id || event.id}/subevents`);
        setSubs(Array.isArray(data) ? data : (data?.subEvents || []));
      } catch (e) {
        setSubs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSubs();
  }, [event]);

  const openRegisterForm = (sub) => {
    if (!auth?.user?._id) { setToast("Please login as student to register."); return; }
    setCurrentSub(sub);
    setFormData({ name: auth?.user?.name || "", section: "", year: "", dob: "", email: auth?.user?.email || "", contact: auth?.user?.phone || "" });
    setShowForm(true);
  };

  const submitRegistration = async (e) => {
    e.preventDefault();
    if (!currentSub) return;
    try {
      const subId = String(
        currentSub?._id || currentSub?.id || currentSub?._id?._id || currentSub?._id?.$oid || currentSub?.name || ""
      );
      const evtId = String(event?._id || event?.id || "");
      if (!subId || !evtId) {
        setToast("Unable to resolve event/sub-event. Please refresh and try again.");
        return;
      }
      await api.post(`/registrations/register`, {
        studentId: auth.user._id,
        eventId: evtId,
        subEventId: subId,
        name: formData.name,
        section: formData.section,
        year: formData.year,
        dob: formData.dob,
        email: formData.email,
        contact: formData.contact,
      });
      setRegistered((m) => ({ ...m, [subId]: true }));
      setShowForm(false);
      setToast("Registered successfully. You can continue registering or pay from Payment List.");
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Registration failed";
      setToast(msg);
    }
  };

  const toggleSubscribe = async (sub) => {
    if (!auth?.user?._id) { setToast("Please login as student to subscribe."); return; }
    const key = sub?._id || sub?.id || null; // allow event-level in future
    const isOn = !!subscribed[key];
    try {
      const body = { studentId: auth.user._id, eventId: event._id || event.id, subEventId: key };
      const url = isOn ? "/subscriptions/unsubscribe" : "/subscriptions/subscribe";
      await api.post(url, body);
      setSubscribed((m) => ({ ...m, [key]: !isOn }));
      setToast(isOn ? `Unsubscribed from ${sub.name}` : `Subscribed to ${sub.name}`);
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Subscription failed";
      setToast(msg);
    }
  };

  const submitFeedback = async () => {
    if (!auth?.token) { setToast("Please login to submit feedback."); return; }
    try {
      await api.post(`/feedback/${event._id || event.id}`, {
        feedback: fb.text,
        rating: Number(fb.rating) || 0,
      });
      setFb({ rating: 0, text: "" });
      setToast("Feedback submitted. Thanks!");
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Feedback failed";
      setToast(msg);
    }
  };

  if (!event) return <p className="sse-center sse-error">No event data found.</p>;

  return (
    <div className="sse-page">
      <h2 className="sse-title">{event.name} – Sub Events</h2>

      {loading ? (
        <p className="sse-center sse-muted">Loading...</p>
      ) : (
        <div className="sse-grid">
          {subs.map((sub) => {
            const key = sub._id || sub.id;
            return (
              <div key={key} className="sse-card">
                <h3 className="sse-card-title">{sub.name}</h3>
                {sub.time && <p className="sse-card-line">🕒 {sub.time}</p>}
                {sub.venue && <p className="sse-card-line">📍 {sub.venue}</p>}

                <div className="sse-actions">
                  <button className={`btn ${registered[key] ? "btn-disabled" : "btn-primary"}`} disabled={!!registered[key]} onClick={() => openRegisterForm(sub)}>
                    {registered[key] ? "Registered ✅" : "Register"}
                  </button>
                  <button className={`btn ${subscribed[key] ? "btn-secondary-on" : "btn-secondary"}`} onClick={() => toggleSubscribe(sub)}>
                    {subscribed[key] ? "Subscribed" : "Receive updates"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="sse-feedback">
        <h4 className="sse-feedback-title">Submit Feedback for this Event</h4>
        <div className="sse-feedback-row">
          <input className="sse-input" type="number" min="1" max="5" placeholder="Rating (1-5)" value={fb.rating} onChange={(e) => setFb((x) => ({ ...x, rating: e.target.value }))} />
          <input className="sse-input" type="text" placeholder="Your feedback" value={fb.text} onChange={(e) => setFb((x) => ({ ...x, text: e.target.value }))} />
          <button className="btn btn-accent" onClick={submitFeedback}>Submit</button>
        </div>
      </div>

      {toast && <div className="sse-toast" onAnimationEnd={() => setToast("")}>{toast}</div>}

      {showForm && (
        <div className="sse-modal">
          <div className="sse-modal-card">
            <h3 className="sse-modal-title">Register for {currentSub?.name}</h3>
            <form onSubmit={submitRegistration} className="sse-form">
              <input className="sse-input" placeholder="Full name" value={formData.name} onChange={(e)=>setFormData({...formData,name:e.target.value})} required />
              <input className="sse-input" placeholder="Section (e.g., CSE-A)" value={formData.section} onChange={(e)=>setFormData({...formData,section:e.target.value})} />
              <select className="sse-input" value={formData.year} onChange={(e)=>setFormData({...formData,year:e.target.value})} required>
                <option value="" disabled>Year (B.Tech)</option>
                <option value="2nd">2nd</option>
                <option value="3rd">3rd</option>
                <option value="4th">4th</option>
              </select>
              <input className="sse-input" type="date" placeholder="Date of Birth" value={formData.dob} onChange={(e)=>setFormData({...formData,dob:e.target.value})} required />
              <input className="sse-input" type="email" placeholder="Email" value={formData.email} onChange={(e)=>setFormData({...formData,email:e.target.value})} required />
              <input className="sse-input" placeholder="Contact" value={formData.contact} onChange={(e)=>setFormData({...formData,contact:e.target.value})} />
              {currentSub?.registrationFee ? (
                <div className="sse-fee">Fee: ₹{Number(currentSub.registrationFee).toFixed(2)}</div>
              ) : (
                <div className="sse-fee">No fee</div>
              )}
              <div className="sse-form-actions">
                <button type="button" className="btn" onClick={()=>setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-accent">Proceed</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
