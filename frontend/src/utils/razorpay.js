import api from "../api/axios";

export async function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
    document.body.appendChild(script);
  });
}

export async function launchRazorpayCheckout({ amountPaise, name, description, notes = {}, prefill = {}, eventId, subEventId, studentId }) {
  await loadRazorpay();
  // get key
  const cfg = await api.get("/payments/config");
  const key = cfg.data?.key;
  if (!key) throw new Error("Razorpay key not configured on server");

  // create order
  const order = await api.post("/payments/order", {
    amount: amountPaise,
    currency: "INR",
    receipt: `evt_${eventId || "unknown"}_sub_${subEventId || "unknown"}_${Date.now()}`,
    notes: { ...notes, eventId, subEventId, studentId },
  });

  const options = {
    key,
    amount: amountPaise,
    currency: "INR",
    name: name || "Event Payment",
    description: description || "Sub-event registration fee",
    order_id: order.data?.id,
    prefill: {
      name: prefill.name || "",
      email: prefill.email || "",
      contact: prefill.contact || "",
    },
    theme: { color: "#111827" },
  };

  return new Promise((resolve, reject) => {
    // Attach handler BEFORE opening
    options.handler = async function (response) {
      try {
        const verify = await api.post("/payments/verify", {
          ...response,
          eventId,
          subEventId,
          studentId,
        });
        resolve(verify.data);
      } catch (e) {
        reject(e);
      }
    };
    const rz = new window.Razorpay(options);
    rz.on("payment.failed", function (resp) {
      reject(resp?.error || new Error("Payment failed"));
    });
    rz.open();
  });
}
