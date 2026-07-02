import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/dashboard/centralized");
  };

  const user = useMemo(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored && stored !== "undefined") return JSON.parse(stored);
    } catch {}
    return null;
  }, []);

  return (
    <div
      className="home-container"
      style={{
        backgroundImage: "url('/Home.jpg')",
      }}
    >
      <div className="overlay">
        <h1 className="project-title">Welcome to EventMate</h1>
        <p className="project-description">
          EventMate is your one-stop digital solution for managing all college-level events —
          from technical fests to cultural celebrations. It streamlines event proposals,
          approvals, registrations, and reporting with full transparency and automation.
        </p>
        <p className="project-description">
          Whether you're a student, faculty, or organizer, EventMate simplifies the process,
          enhances collaboration, and brings every event to life — all in one place.
        </p>
        <button
          className="get-started-btn"
          onClick={handleGetStarted}
          aria-label="Go to Centralized Dashboard"
          title="Open Centralized Dashboard"
        >
          {user ? "Open Centralized Dashboard" : "Get Started →"}
        </button>
      </div>
    </div>
  );
};

export default Home;