import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  // Safely load user info from localStorage
  useEffect(() => {
    const readUser = () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser && storedUser !== "undefined") {
          setUser(JSON.parse(storedUser));
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Error parsing user data:", err);
        localStorage.removeItem("user");
        setUser(null);
      }
    };

    // Read on mount and on every route change
    readUser();

    // Listen to storage changes (multi-tab or programmatic changes)
    const onStorage = (e) => {
      if (e.key === "user") readUser();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [location]);

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Brand / Title */}
        <h1
          className="navbar-brand"
          onClick={() => navigate("/")}
          style={{ display: 'flex', alignItems: 'center' }}
        >
          <img
            src="/LOGO.jpg"
            alt="EventMate Logo"
            style={{ width: 36, height: 36, objectFit: 'contain', marginRight: 10, display: 'inline-block' }}
          />
          EventMate
        </h1>

        {/* Right side: auth controls */}
        <div className="navbar-controls">
          {!user && (
            <>
              <Link to="/" className="navbar-home-link">Home</Link>
              <Link to="/dashboard/centralized" className="navbar-dashboard-link">Centralized Dashboard</Link>
              <Link to="/about" className="navbar-dashboard-link">About</Link>
              <Link to="/contact" className="navbar-dashboard-link">Contact</Link>
              <Link to="/login" className="navbar-login-btn">Login</Link>
            </>
          )}

          {user && user.role === "faculty" && (
            <>
              <NavLink to="/dashboard/faculty" className="navbar-dashboard-link">Dashboard</NavLink>
              <NavLink to="/faculty/event-form" className="navbar-dashboard-link">Event Form</NavLink>
              <NavLink to="/faculty/calendar" className="navbar-dashboard-link">Calendar</NavLink>
              <NavLink to="/faculty/venue-scheduler" className="navbar-dashboard-link">Venue Scheduler</NavLink>
              <NavLink to="/faculty/profile" className="navbar-dashboard-link">Profile</NavLink>
              <NavLink to="/faculty/notifications" className="navbar-dashboard-link">Notifications</NavLink>
              <div className="navbar-user-info" style={{ marginLeft: 12 }}>
                <span className="user-email">{user.email}</span>
                <span className="user-role-separator">•</span>
                <span className="user-role">{user.role}</span>
              </div>
              <button onClick={handleLogout} className="navbar-logout-btn">Logout</button>
            </>
          )}

          {user && user.role === "admin" && (
            <>
              <NavLink to="/dashboard/admin" className="navbar-dashboard-link">Dashboard</NavLink>
              <NavLink to="/dashboard/admin/events" className="navbar-dashboard-link">All Events</NavLink>
              <NavLink to="/dashboard/admin/faculty" className="navbar-dashboard-link">Faculty</NavLink>
              <NavLink to="/dashboard/admin/venue-requests" className="navbar-dashboard-link">Venue Requests</NavLink>
              <NavLink to="/dashboard/admin/analytics" className="navbar-dashboard-link">Analytics</NavLink>
              <NavLink to="/dashboard/admin/calendar" className="navbar-dashboard-link">Calendar</NavLink>
              <div className="navbar-user-info" style={{ marginLeft: 12 }}>
                <span className="user-email">{user.email}</span>
                <span className="user-role-separator">•</span>
                <span className="user-role">{user.role}</span>
              </div>
              <button onClick={handleLogout} className="navbar-logout-btn">Logout</button>
            </>
          )}

          {user && user.role === "organizer" && (
            <>
              <NavLink to="/dashboard/organizer" className="navbar-dashboard-link">Create Event Details</NavLink>
              <NavLink to="/organizer/monitor" className="navbar-dashboard-link">Monitor Participation</NavLink>
              <NavLink to="/organizer/profile" className="navbar-dashboard-link">Profile</NavLink>
              <NavLink to="/organizer/calendar" className="navbar-dashboard-link">Calendar</NavLink>
              <div className="navbar-user-info" style={{ marginLeft: 12 }}>
                <span className="user-email">{user.email}</span>
                <span className="user-role-separator">•</span>
                <span className="user-role">{user.role}</span>
              </div>
              <button onClick={handleLogout} className="navbar-logout-btn">Logout</button>
            </>
          )}

          {user && user.role === "student" && (
            <>
              <NavLink to="/dashboard/student" className="navbar-dashboard-link">Dashboard</NavLink>
              <NavLink to="/student/participated" className="navbar-dashboard-link">Participated Events</NavLink>
              <NavLink to="/student/notifications" className="navbar-dashboard-link">Notifications</NavLink>
              <NavLink to="/student/calendar" className="navbar-dashboard-link">Calendar</NavLink>
              <NavLink to="/student/profile" className="navbar-dashboard-link">Profile</NavLink>
              <NavLink to="/payments" className="navbar-dashboard-link">Payment List</NavLink>
              <NavLink to="/student/results" className="navbar-dashboard-link">Results</NavLink>
              <div className="navbar-user-info" style={{ marginLeft: 12 }}>
                <span className="user-email">{user.email}</span>
                <span className="user-role-separator">•</span>
                <span className="user-role">{user.role}</span>
              </div>
              <button onClick={handleLogout} className="navbar-logout-btn">Logout</button>
            </>
          )}

          {user && user.role !== "faculty" && user.role !== "admin" && user.role !== "organizer" && user.role !== "student" && (
            <>
              <Link to="/" className="navbar-home-link">Home</Link>
              <Link to="/dashboard/centralized" className="navbar-dashboard-link">Centralized Dashboard</Link>
              <Link to="/about" className="navbar-dashboard-link">About</Link>
              <Link to="/contact" className="navbar-dashboard-link">Contact</Link>
              <Link to={`/dashboard/${user.role}`} className="navbar-dashboard-link">Dashboard</Link>
              <div className="navbar-user-info" style={{ marginLeft: 12 }}>
                <span className="user-email">{user.email}</span>
                <span className="user-role-separator">•</span>
                <span className="user-role">{user.role}</span>
              </div>
              <button onClick={handleLogout} className="navbar-logout-btn">Logout</button>
            </>
          )}
        </div>
      </div>

      {/* Faculty tabs removed; links are shown in top bar for faculty */}

      {/* Organizer tabs moved to top header */}
    </nav>
  );
}