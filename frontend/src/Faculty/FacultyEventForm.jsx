import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./FacultyEventForm.css";

const FacultyEventForm = () => {
  const [event, setEvent] = useState({
    name: "",
    description: "",
    type: "",
    date: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setEvent({ ...event, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: event.name,
        description: event.description,
        type: event.type || undefined,
        date: event.date,
      };
      await api.post("/events", payload);
      alert("Event created successfully");
      // Redirect to dashboard after successful submission
      navigate("/dashboard/faculty");
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="faculty-event-form">
      <div className="form-container">
        <div className="form-header">
          <h2>Create New Event</h2>
          <p>Fill in the details to create a new event for students</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Event Name Field */}
          <div className="form-field">
            <label htmlFor="name" className="field-label">
              Event Name <span className="required">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter event name"
              value={event.name}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          {/* Description Field */}
          <div className="form-field">
            <label htmlFor="description" className="field-label">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Provide a detailed description of the event"
              value={event.description}
              onChange={handleChange}
              required
              className="form-textarea"
            />
          </div>

          {/* Category and Date Row */}
          <div className="form-row">
            {/* Event Type Field */}
            <div className="form-field">
              <label htmlFor="type" className="field-label">
                Event Category
              </label>
              <select
                id="type"
                name="type"
                value={event.type}
                onChange={handleChange}
                className="form-select"
              >
                <option value="">Select Category</option>
                <option value="Fest">Fest</option>
                <option value="Technical">Technical</option>
                <option value="Sports">Sports</option>
                <option value="Cultural">Cultural</option>
              </select>
            </div>

            {/* Event Date Field */}
            <div className="form-field">
              <label htmlFor="date" className="field-label">
                Event Date <span className="required">*</span>
              </label>
              <input
                id="date"
                name="date"
                type="date"
                value={event.date}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="form-actions">
            <button
              type="submit"
              disabled={submitting}
              className={`submit-button ${submitting ? 'submitting' : ''}`}
            >
              {submitting ? (
                <>
                  <span className="spinner"></span>
                  Creating Event...
                </>
              ) : (
                <>
                  <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Create Event
                </>
              )}
            </button>
          </div>
        </form>

        {/* Info Section */}
        <div className="form-info">
          <div className="info-icon">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="info-content">
            <h3>Event Submission Process</h3>
            <p>
              After submission, your event will be reviewed by the admin team. 
              You can track the approval status from your dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyEventForm;