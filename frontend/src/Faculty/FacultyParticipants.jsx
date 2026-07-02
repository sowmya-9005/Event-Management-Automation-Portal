import React from "react";
import "./css/FacultyParticipants.css";

const FacultyParticipants = () => {
  const participants = [
    { name: "John Doe", reg: "21IT001", checkedIn: true },
    { name: "Priya Sharma", reg: "21IT002", checkedIn: false },
  ];

  return (
    <div className="faculty-participants">
      <h2>Participants List</h2>
      <button>Export Attendance (CSV)</button>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Register No.</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {participants.map((p, i) => (
            <tr key={i}>
              <td>{p.name}</td>
              <td>{p.reg}</td>
              <td>{p.checkedIn ? "✅ Checked In" : "❌ Not Checked In"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button>Mark Attendance</button>
    </div>
  );
};

export default FacultyParticipants;
