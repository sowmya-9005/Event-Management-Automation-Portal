// src/pages/PaymentListPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { launchRazorpayCheckout } from "../utils/razorpay";
import "./PaymentListPage.css";
import api from "../api/axios";

export default function PaymentListPage() {
  const [regs, setRegs] = useState([]);
  const [subs, setSubs] = useState({}); // subEventId -> subevent
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null); // subEventId currently paying
  const [toast, setToast] = useState("");
  const auth = useMemo(() => {
    const u = (() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } })();
    return { user: u };
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!auth?.user?._id) return setLoading(false);
      try {
        const { data } = await api.get(`/registrations/student/${auth.user._id}`);
        const list = Array.isArray(data) ? data : [];
        setRegs(list);
        // fetch unique subevents
        const ids = [...new Set(list.map(x => x.subEventId))].filter(Boolean);
        const fetched = {};
        await Promise.all(ids.map(async (id) => {
          try {
            const { data: s } = await api.get(`/subevents/${id}`);
            fetched[id] = s;
          } catch {}
        }));
        setSubs(fetched);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [auth?.user?._id]);

  const toPayItems = regs.filter(r => (r.paymentStatus !== "paid") && (Number(r.amount) > 0));

  const payNow = async (reg) => {
    const sub = subs[reg.subEventId];
    setPaying(reg.subEventId);
    try {
      await launchRazorpayCheckout({
        amountPaise: Math.round(Number(reg.amount) * 100),
        name: reg?.event?.name || "Event Payment",
        description: sub?.name || "Sub-event",
        prefill: { name: reg?.name || auth?.user?.name || "", email: reg?.email || auth?.user?.email || "", contact: reg?.contact || auth?.user?.phone || "" },
        notes: {},
        eventId: reg?.event?._id || reg?.event,
        subEventId: reg?.subEventId,
        studentId: auth.user._id,
      });
      // reload list after success
      const { data } = await api.get(`/registrations/student/${auth.user._id}`);
      setRegs(Array.isArray(data) ? data : []);
      setToast("Payment successful. Thank you!");
    } catch (e) {
      // noop; razorpay.js already shows errors via alert in PaymentPage. We keep silent.
    } finally {
      setPaying(null);
    }
  };

  return (
    <div className="pl-page">
      <h2 className="pl-title">Pending Payments</h2>
      {loading ? (
        <p className="pl-muted pl-center">Loading...</p>
      ) : toPayItems.length === 0 ? (
        <p className="pl-muted pl-center">No pending payments.</p>
      ) : (
        <div className="pl-grid">
          {toPayItems.map((reg) => {
            const sub = subs[reg.subEventId];
            return (
              <div key={`${reg._id}`} className="pl-card">
                <div className="pl-head">
                  <div className="pl-evt">{reg?.event?.name || "Event"}</div>
                  <div className="pl-amt">₹{Number(reg.amount).toFixed(2)}</div>
                </div>
                <div className="pl-sub">{sub?.name || "Sub-event"}</div>
                {sub?.paymentQrUrl && (
                  <div className="pl-qr">
                    <img src={sub.paymentQrUrl} alt="Payment QR" className="pl-qr-img" />
                    <div className="pl-qr-note">Scan to pay (optional). You can also use Razorpay.</div>
                  </div>
                )}
                <div className="pl-actions">
                  <button className="btn btn-accent" disabled={paying===reg.subEventId} onClick={() => payNow(reg)}>
                    {paying===reg.subEventId ? "Processing..." : "Pay Now"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {toast && <div className="pl-toast" onAnimationEnd={() => setToast("")}>{toast}</div>}
    </div>
  );
}
