// src/components/faculty/FacultyNotifications.jsx
import React from "react";
import "./FacultyNotifications.css"; // Make sure this CSS file exists

const FacultyNotifications = () => {
  // Placeholder notifications data
  const notifications = [
    { id: 1, message: "New event approval pending." },
    { id: 2, message: "Venue booking confirmed for TechFest." },
    { id: 3, message: "Reminder: Submit your event report." },
  ];

  return (
    <div className="faculty-notifications-container">
      <h2>Faculty Notifications</h2>
      {notifications.length === 0 ? (
        <p>No notifications available.</p>
      ) : (
        <ul className="notifications-list">
          {notifications.map((notif) => (
            <li key={notif.id} className="notification-item">
              {notif.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FacultyNotifications;
