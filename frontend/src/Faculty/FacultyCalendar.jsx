import React, { useEffect, useState } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import axios from "axios";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./FacultyCalendar.css";

const localizer = momentLocalizer(moment);

// Create axios instance directly
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add interceptors
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // FIXED: Added backticks
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const FacultyCalendar = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [view, setView] = useState("month");

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const res = await api.get("/events");
        const mapped = (res.data || []).map((e, idx) => {
          const dt = new Date(e.date);
          const end = new Date(dt);
          end.setHours(end.getHours() + 2);
          
          return {
            id: e._id || idx,
            title: e.name,
            start: isNaN(dt.getTime()) ? new Date() : dt,
            end: isNaN(end.getTime()) ? new Date() : end,
            venue: e.venue || "TBA",
            status: e.status || "pending",
            type: e.type || "General",
            description: e.description,
            createdBy: e.createdBy?.name || "Faculty"
          };
        });
        setEvents(mapped);
      } catch (err) {
        console.error(err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    loadEvents();
  }, []);

  const getEventStyle = (event) => {
    // Determine base color based on event type
    let backgroundColor = '#3b82f6'; // Default blue
    let textColor = '#ffffff';
    
    if (event.type) {
      const type = event.type.toLowerCase();
      if (type.includes('workshop')) {
        backgroundColor = '#10b981'; // Green
      } else if (type.includes('meeting')) {
        backgroundColor = '#8b5cf6'; // Purple
      } else if (type.includes('lecture')) {
        backgroundColor = '#3b82f6'; // Blue
      } else if (type.includes('exam')) {
        backgroundColor = '#ef4444'; // Red
        textColor = '#ffffff';
      }
    }
    
    // Adjust for event status
    if (event.status === 'pending') {
      backgroundColor = '#f59e0b'; // Yellow for pending
      textColor = '#1f2937';
    } else if (event.status === 'rejected') {
      backgroundColor = '#ef4444'; // Red for rejected
      textColor = '#ffffff';
    }
    
    return {
      style: {
        backgroundColor,
        color: textColor,
        borderRadius: '6px',
        border: 'none',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        padding: '4px 8px',
        margin: '2px 0',
        fontSize: '0.85rem',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      }
    };
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
  };

  const handleCloseModal = () => {
    setSelectedEvent(null);
  };

  const EventComponent = ({ event }) => {
    // Get event type class for styling
    const getEventTypeClass = (type) => {
      if (!type) return 'event-type-general';
      const lowerType = type.toLowerCase();
      if (lowerType.includes('lecture')) return 'event-type-lecture';
      if (lowerType.includes('workshop')) return 'event-type-workshop';
      if (lowerType.includes('meeting')) return 'event-type-meeting';
      if (lowerType.includes('exam')) return 'event-type-exam';
      return 'event-type-general';
    };

    // Format time range
    const timeRange = `${moment(event.start).format('h:mma')} - ${moment(event.end).format('h:mma')}`;
    
    return (
      <div className={`custom-event ${getEventTypeClass(event.type)}`}>
        <div className="event-header">
          <div className="event-title">
            {event.title}
          </div>
          {event.status && (
            <span className={`status-badge ${event.status}`}>
              {event.status}
            </span>
          )}
        </div>
        
        <div className="event-time">
          <i className="far fa-clock mr-1"></i>
          {timeRange}
        </div>
        
        {event.venue && event.venue !== 'TBA' && (
          <div className="event-venue">
            <i className="fas fa-map-marker-alt mr-1"></i>
            {event.venue}
          </div>
        )}
        
        {event.type && (
          <div className="event-type-badge">
            {event.type}
          </div>
        )}
      </div>
    );
  };

  const CustomToolbar = (toolbar) => {
    const goToBack = () => {
      toolbar.onNavigate('PREV');
    };

    const goToNext = () => {
      toolbar.onNavigate('NEXT');
    };

    const goToCurrent = () => {
      toolbar.onNavigate('TODAY');
    };

    const changeView = (viewName) => {
      toolbar.onView(viewName);
      setView(viewName);
    };

    return (
      <div className="custom-toolbar">
        <div className="toolbar-left">
          <button className="toolbar-btn today-btn" onClick={goToCurrent}>
            Today
          </button>
          <button className="toolbar-btn nav-btn" onClick={goToBack}>
            ‹
          </button>
          <button className="toolbar-btn nav-btn" onClick={goToNext}>
            ›
          </button>
          <span className="current-label">
            {toolbar.label}
          </span>
        </div>
        
        <div className="toolbar-right">
          <button 
            className={`view-btn ${view === 'month' ? 'active' : ''}`}
            onClick={() => changeView('month')}
          >
            Month
          </button>
          <button 
            className={`view-btn ${view === 'week' ? 'active' : ''}`}
            onClick={() => changeView('week')}
          >
            Week
          </button>
          <button 
            className={`view-btn ${view === 'day' ? 'active' : ''}`}
            onClick={() => changeView('day')}
          >
            Day
          </button>
          <button 
            className={`view-btn ${view === 'agenda' ? 'active' : ''}`}
            onClick={() => changeView('agenda')}
          >
            Agenda
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="faculty-calendar-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading calendar events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="faculty-calendar-container">
      <div className="calendar-header">
        <div className="header-content">
          <h1>Event Calendar</h1>
          <p>View and manage your scheduled events</p>
        </div>
        
        <div className="legend-section">
          <div className="legend-title">Event Types</div>
          <div className="legend-items">
            <div className="legend-item">
              <span className="color-dot" style={{backgroundColor: '#3b82f6'}}></span>
              <span>Lecture</span>
            </div>
            <div className="legend-item">
              <span className="color-dot" style={{backgroundColor: '#10b981'}}></span>
              <span>Workshop</span>
            </div>
            <div className="legend-item">
              <span className="color-dot" style={{backgroundColor: '#8b5cf6'}}></span>
              <span>Meeting</span>
            </div>
            <div className="legend-item">
              <span className="color-dot" style={{backgroundColor: '#6b7280'}}></span>
              <span>General</span>
            </div>
          </div>
        </div>
      </div>

      <div className="calendar-wrapper">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '70vh', borderRadius: '12px', overflow: 'hidden' }}
          onSelectEvent={handleSelectEvent}
          components={{
            event: EventComponent,
            toolbar: CustomToolbar
          }}
          eventPropGetter={getEventStyle}
          views={['month', 'week', 'day', 'agenda']}
          defaultView="month"
          popup
          selectable
          className="custom-calendar"
          dayPropGetter={(date) => {
            const today = new Date();
            const isToday = date.getDate() === today.getDate() && 
                           date.getMonth() === today.getMonth() && 
                           date.getFullYear() === today.getFullYear();
            return {
              className: isToday ? 'rbc-today' : ''
            };
          }}
        />
      </div>

      {selectedEvent && (
        <div className="event-modal-overlay" onClick={handleCloseModal}>
          <div className="event-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedEvent.title}</h3>
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>
            <div className="modal-content">
              <div className="event-detail">
                <span className="detail-label">Date & Time:</span>
                <span className="detail-value">
                  {moment(selectedEvent.start).format('MMMM Do YYYY, h:mm A')} - {moment(selectedEvent.end).format('h:mm A')}
                </span>
              </div>
              <div className="event-detail">
                <span className="detail-label">Venue:</span>
                <span className="detail-value">{selectedEvent.venue}</span>
              </div>
              <div className="event-detail">
                <span className="detail-label">Type:</span>
                <span className="detail-value">{selectedEvent.type}</span>
              </div>
              <div className="event-detail">
                <span className="detail-label">Status:</span>
                <span className={`status-badge ${selectedEvent.status}`}>
                  {selectedEvent.status}
                </span>
              </div>
              <div className="event-detail">
                <span className="detail-label">Organizer:</span>
                <span className="detail-value">{selectedEvent.createdBy}</span>
              </div>
              {selectedEvent.description && (
                <div className="event-detail full-width">
                  <span className="detail-label">Description:</span>
                  <p className="detail-value description">{selectedEvent.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyCalendar;