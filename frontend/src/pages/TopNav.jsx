import React from "react";
import { NavLink } from "react-router-dom";
import "./TopNav.css"; // your CSS file

const TopNav = () => {
  return (
    <header className="topnav-header">
      <div className="brand-name" style={{ display: 'flex', alignItems: 'center' }}>
        <img
          src="/LOGO.jpg"

          alt="EventMate Logo"
          style={{ width: 36, height: 36, objectFit: 'contain', marginRight: 10, display: 'inline-block' }}
        />
        EventMate
      </div>
      <nav className="topnav">
        <NavLink
          to="/dashboard/faculty"
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
        >
          Dashboard
        </NavLink>
      
       
        <NavLink
          to="/faculty/calendar"
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
        >
          Calendar
        </NavLink>
        <NavLink
          to="/faculty/venue-scheduler"
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
        >
          Venue Scheduler
        </NavLink>
        <NavLink
          to="/faculty/profile"
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
        >
          Profile
        </NavLink>
        <NavLink
          to="/faculty/notifications"
          className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
        >
          Notifications
        </NavLink>
        
      </nav>
    </header>
  );
};

export default TopNav;