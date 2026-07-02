// src/components/faculty/FacultyVenueScheduler.jsx
import React, { useState, useEffect } from "react";
import api from "../api/axios";
import "./FacultyVenueScheduler.css";

const FacultyVenueScheduler = () => {
  const [venues, setVenues] = useState([
    { 
      id: 1, 
      name: "Main Auditorium", 
      capacity: "500 people", 
      facilities: ["Projector", "Sound System", "AC"],
      bookedSlots: ["2024-01-15 10:00-12:00", "2024-01-16 14:00-16:00"],
      image: "🎭"
    },
    { 
      id: 2, 
      name: "Computer Lab 1", 
      capacity: "40 computers", 
      facilities: ["Computers", "Projector", "WiFi"],
      bookedSlots: ["2024-01-15 09:00-11:00", "2024-01-17 13:00-15:00"],
      image: "💻"
    },
    { 
      id: 3, 
      name: "Seminar Hall", 
      capacity: "100 people", 
      facilities: ["Projector", "Whiteboard", "AC"],
      bookedSlots: ["2024-01-16 10:00-12:00"],
      image: "🎓"
    },
    { 
      id: 4, 
      name: "Sports Ground", 
      capacity: "Unlimited", 
      facilities: ["Sports Equipment", "Changing Rooms"],
      bookedSlots: ["2024-01-15 16:00-18:00"],
      image: "⚽"
    },
    { 
      id: 5, 
      name: "Conference Room", 
      capacity: "30 people", 
      facilities: ["Video Conferencing", "Projector", "AC"],
      bookedSlots: [],
      image: "💼"
    },
    { 
      id: 6, 
      name: "Art Studio", 
      capacity: "25 people", 
      facilities: ["Art Supplies", "Natural Light", "Storage"],
      bookedSlots: ["2024-01-17 10:00-12:00"],
      image: "🎨"
    }
  ]);

  const [selectedVenue, setSelectedVenue] = useState(null);
  const [requestData, setRequestData] = useState({
    date: "",
    startTime: "",
    endTime: "",
    purpose: "",
    eventType: ""
  });
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState("venues");

  // Load my requests from backend
  const loadMyRequests = async () => {
    try {
      const res = await api.get('/venues/my-requests');
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch {
      setRequests([]);
    }
  };

  useEffect(() => {
    loadMyRequests();
  }, []);

  // No need to preload events for request endpoint; it's name/date/time based

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRequestData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRequestSlot = async (venue) => {
    if (!requestData.date || !requestData.startTime || !requestData.endTime) {
      alert("Please fill in all required fields: date, start time, and end time.");
      return;
    }

    const slot = `${requestData.date} ${requestData.startTime}-${requestData.endTime}`;
    if (venue.bookedSlots.includes(slot)) {
      alert("This time slot is already booked. Please choose a different time.");
      return;
    }

    try {
      // Submit to backend venue request API
      const body = {
        facultyName: (JSON.parse(localStorage.getItem('user'))?.name) || '',
        facultyEmail: (JSON.parse(localStorage.getItem('user'))?.email) || '',
        venueName: venue.name,
        date: requestData.date,
        startTime: requestData.startTime,
        endTime: requestData.endTime,
        eventType: requestData.eventType,
        purpose: requestData.purpose,
      };
      const res = await api.post('/venues/request', body);
      if (res.data?.data) {
        // Ensure latest from backend and show in My Requests tab
        await loadMyRequests();
        setActiveTab('requests');
      }
      alert(`Request for ${venue.name} at ${slot} has been sent to Admin for approval.`);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to submit request');
    }

    setRequestData({
      date: "",
      startTime: "",
      endTime: "",
      purpose: "",
      eventType: ""
    });
    setSelectedVenue(null);
  };

  const cancelRequest = (requestId) => {
    // Only remove locally for UI; real cancel flow can be added if backend supports
    setRequests(prev => prev.filter(req => (req._id || req.id) !== requestId));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'status-approved';
      case 'rejected': return 'status-rejected';
      case 'pending': return 'status-pending';
      default: return 'status-pending';
    }
  };

  return (
    <div className="faculty-venue-scheduler">
      <div className="scheduler-header">
        <h2>Venue Booking System</h2>
        <p>Book venues for your events and activities</p>
      </div>

      <div className="tabs">
        <button 
          className={`tab-button ${activeTab === 'venues' ? 'active' : ''}`}
          onClick={() => setActiveTab('venues')}
        >
          Available Venues
        </button>
        <button 
          className={`tab-button ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          My Requests ({requests.length})
        </button>
      </div>

      {activeTab === 'venues' && (
        <div className="venues-section">
          <div className="venues-grid">
            {venues.map((venue) => (
              <div key={venue.id} className="venue-card">
                <div className="venue-header">
                  <span className="venue-icon">{venue.image}</span>
                  <h3>{venue.name}</h3>
                </div>
                
                <div className="venue-details">
                  <div className="detail-item">
                    <span className="detail-label">Capacity:</span>
                    <span className="detail-value">{venue.capacity}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Facilities:</span>
                    <span className="detail-value">{venue.facilities.join(", ")}</span>
                  </div>
                </div>

                <div className="booked-slots">
                  <h4>Booked Slots:</h4>
                  {venue.bookedSlots.length > 0 ? (
                    <ul>
                      {venue.bookedSlots.map((slot, index) => (
                        <li key={index} className="booked-slot">
                          {slot.replace(' ', ' at ')}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="no-slots">No bookings yet</p>
                  )}
                </div>

                <button 
                  className="request-btn"
                  onClick={() => setSelectedVenue(venue)}
                >
                  Request Booking
                </button>
              </div>
            ))}
          </div>

          {selectedVenue && (
            <div className="booking-modal">
              <div className="modal-content">
                <div className="modal-header">
                  <h3>Request Booking - {selectedVenue.name}</h3>
                  <button 
                    className="close-btn"
                    onClick={() => setSelectedVenue(null)}
                  >
                    ×
                  </button>
                </div>
                
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={requestData.date}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="time-inputs">
                  <div className="form-group">
                    <label>Start Time *</label>
                    <input
                      type="time"
                      name="startTime"
                      value={requestData.startTime}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>End Time *</label>
                    <input
                      type="time"
                      name="endTime"
                      value={requestData.endTime}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Purpose</label>
                  <textarea
                    name="purpose"
                    value={requestData.purpose}
                    onChange={handleInputChange}
                    placeholder="Brief description of the event purpose..."
                    rows="3"
                  />
                </div>

                <div className="modal-actions">
                  <button 
                    className="cancel-btn"
                    onClick={() => setSelectedVenue(null)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="submit-request-btn"
                    onClick={() => handleRequestSlot(selectedVenue)}
                  >
                    Submit Request
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {activeTab === 'requests' && (
        <div className="requests-section">
          {requests.length === 0 ? (
            <p className="no-slots">No requests yet</p>
          ) : (
            <div className="requests-list">
              {requests.map((request) => (
                <div key={request._id || request.id} className="request-card">
                  <div className="request-header">
                    <h4>{request.venueName}</h4>
                    <span className={`status-badge ${request.status === 'approved' ? 'status-approved' : request.status === 'rejected' ? 'status-rejected' : 'status-pending'}`}>
                      {request.status === 'approved' ? 'Approved' : request.status === 'rejected' ? 'Rejected' : 'Pending Review'}
                    </span>
                  </div>

                  <div className="request-details">
                    <div className="request-detail">
                      <span className="detail-label">Date:</span>
                      <span className="detail-value">{request.date}</span>
                    </div>
                    <div className="request-detail">
                      <span className="detail-label">Time:</span>
                      <span className="detail-value">{request.startTime} - {request.endTime}</span>
                    </div>
                    {request.eventType && (
                      <div className="request-detail">
                        <span className="detail-label">Event Type:</span>
                        <span className="detail-value">{request.eventType}</span>
                      </div>
                    )}
                    {request.purpose && (
                      <div className="request-detail">
                        <span className="detail-label">Purpose:</span>
                        <span className="detail-value">{request.purpose}</span>
                      </div>
                    )}
                    <div className="request-detail">
                      <span className="detail-label">Requested:</span>
                      <span className="detail-value">{new Date(request.createdAt || Date.now()).toLocaleString()}</span>
                    </div>
                  </div>

                  {request.status === 'pending' && (
                    <div className="request-actions">
                      <button 
                        className="cancel-request-btn"
                        onClick={() => cancelRequest(request._id || request.id)}
                      >
                        Cancel Request
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FacultyVenueScheduler;