// src/pages/AboutPage.jsx
import React from "react";
import "./Events.css";

export default function AboutPage() {
  return (
    <div className="subevent-page" style={{ alignItems: "flex-start" }}>
      <div className="subevent-card" style={{ width: "100%", maxWidth: 900 }}>
        <h1 className="subevent-title">About EventMate</h1>
        <div className="info-banner">
          EventMate is a unified platform to plan, approve, organize and monitor college events with transparency and speed.
        </div>
        <div style={{ color: "#d1d5db", lineHeight: 1.7 }}>
          <p>
            From technical fests to cultural programs, EventMate streamlines the entire lifecycle: proposals, approvals,
            scheduling, registrations, payments, live updates, results, and analytics. Organizers get powerful tools to
            manage sub-events, roles, venues and participation, while students enjoy a smooth and secure registration experience.
          </p>
          <p style={{ marginTop: 12 }}>
            The platform is built with a modern stack and prioritizes clean UX without heavy UI frameworks. It’s designed
            to be reliable for campus-wide usage with integrated dashboards for all stakeholders.
          </p>
        </div>
      </div>
    </div>
  );
}
