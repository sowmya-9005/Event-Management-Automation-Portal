// src/pages/PaymentPage.jsx
import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { launchRazorpayCheckout } from "../utils/razorpay";
import "./PaymentPage.css";

export default function PaymentPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const ss = (() => { try { return JSON.parse(sessionStorage.getItem("payment_state") || "null"); } catch { return null; } })();
  const payload = state || ss || {};
  const { event, subEvent, amountPaise, studentId, prefill } = payload;

  const valid = useMemo(() => !!(event && amountPaise != null && studentId), [event, amountPaise, studentId]);

  const onPay = async () => {
    if (!valid) return;
    try {
      setBusy(true);
      await launchRazorpayCheckout({
        amountPaise,
        name: event?.name || "Event Payment",
        description: subEvent?.name || "Sub-event",
        prefill: prefill || {},
        notes: {},
        eventId: event?._id || event?.id,
        subEventId: subEvent?._id || subEvent?.id,
        studentId,
      });
      navigate(-1); // go back after success
    } catch (err) {
      alert((err?.error?.description) || err?.message || "Payment failed");
    } finally {
      setBusy(false);
    }
  };

  if (!valid) {
    return (
      <div className="pay-page">
        <div className="pay-card">
          <h2 className="pay-title">Payment</h2>
          <p className="pay-muted">Missing payment information. Please start again from the event registration.</p>
          <button className="btn" onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="pay-page">
      <div className="pay-card">
        <h2 className="pay-title">Confirm Payment</h2>
        <div className="pay-summary">
          <div className="row"><span className="k">Event</span><span className="v">{event?.name}</span></div>
          {subEvent?.name && (<div className="row"><span className="k">Sub-Event</span><span className="v">{subEvent?.name}</span></div>)}
          <div className="row"><span className="k">Amount</span><span className="v">₹{(amountPaise/100).toFixed(2)}</span></div>
        </div>
        <div className="pay-actions">
          <button className="btn" onClick={() => navigate(-1)} disabled={busy}>Cancel</button>
          <button className="btn btn-accent" onClick={onPay} disabled={busy}>{busy ? "Processing..." : "Proceed to Pay"}</button>
        </div>
      </div>
    </div>
  );
}
