// src/pages/FacultyDashboard.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function FacultyDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get("/events");
        setEvents(res.data || []);
      } catch (err) {
        console.error(err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const handleEdit = async (id) => {
    try {
      const current = events.find(e => e._id === id);
      if (!current) return;
      
      const name = prompt("Event name", current.name);
      if (name === null) return;
      
      const date = prompt("Event date (YYYY-MM-DD)", current.date);
      if (date === null) return;
      
      const type = prompt("Type (Technical/Cultural/Sports)", current.type || "");
      if (type === null) return;
      
      const description = prompt("Description", current.description || "");
      if (description === null) return;
      
      // FIXED: Use template literal with backticks
      const res = await api.put(`/events/${id}`, { name, date, type, description });
      setEvents(prev => prev.map(e => (e._id === id ? res.data : e)));
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        // FIXED: Use template literal with backticks
        await api.delete(`/events/${id}`);
        setEvents(prev => prev.filter(e => e._id !== id));
      } catch (err) {
        console.error(err.response?.data || err.message);
      }
    }
  };

  const filteredEvents = filter === "All" 
    ? events 
    : events.filter(event => event.type === filter);

  const eventTypes = ["All", "Technical", "Cultural", "Sports"];

  if (loading) return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-700">Loading events...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-indigo-100 px-4 md:px-6 py-8">
      {/* Dashboard Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage and track your events</p>
          </div>
          <button 
            className="mt-4 md:mt-0 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition duration-200 flex items-center"
            onClick={() => navigate('/faculty/event-form')}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add New Event
          </button>
        </div>

        {/* Filter Section */}
        <div className="mb-8 bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Filter by Event Type</h2>
          <div className="flex flex-wrap gap-3">
            {eventTypes.map(type => (
              <button
                key={type}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-colors ${
                  filter === type 
                    ? "bg-blue-600 text-white shadow-md" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                onClick={() => setFilter(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Events Section */}
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">
            {filter === "All" ? "All Events" : `${filter} Events`} 
            <span className="text-gray-500 ml-2">({filteredEvents.length})</span>
          </h2>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-3">No events found</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {filter === "All" 
                ? "You haven't created any events yet. Start by creating your first event!" 
                : `No ${filter.toLowerCase()} events found. Try changing the filter or create a new event.`}
            </p>
            <button 
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium inline-flex items-center shadow-md"
              onClick={() => navigate('/faculty/event-form')}
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Your First Event
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => (
              <EventCard 
                key={event._id} 
                event={event} 
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Event Card Component
function EventCard({ event, onEdit, onDelete }) {
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getTypeColor = (type) => {
    switch(type?.toLowerCase()) {
      case 'technical': return 'bg-blue-100 text-blue-800';
      case 'cultural': return 'bg-purple-100 text-purple-800';
      case 'sports': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'pending': 
      default: 
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getStatusText = (status) => {
    switch(status?.toLowerCase()) {
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'pending': 
      default: 
        return 'Pending Approval';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-200 hover:shadow-md">
      <div className="p-6">
        {/* Header with Type, Date and Status */}
        <div className="flex flex-col space-y-3 mb-4">
          <div className="flex justify-between items-start">
            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getTypeColor(event.type)}`}>
              {event.type || 'Event'}
            </span>
            <div className="text-sm text-gray-500 font-medium text-right">
              {formatDate(event.date)}
            </div>
          </div>
          
          {/* Status Badge */}
          <div className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${getStatusColor(event.status)} text-center`}>
            {getStatusText(event.status)}
          </div>
        </div>
        
        {/* Event Name */}
        <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">{event.name}</h3>
        
        {/* Description */}
        <p className="text-gray-600 mb-6 line-clamp-3">{event.description}</p>
        
        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <button 
            className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => onEdit(event._id)}
            disabled={event.status === 'approved'}
            title={event.status === 'approved' ? 'Cannot edit approved events' : 'Edit event'}
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>
          <button 
            className="text-red-600 hover:text-red-800 font-medium text-sm flex items-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => onDelete(event._id)}
            disabled={event.status === 'approved'}
            title={event.status === 'approved' ? 'Cannot delete approved events' : 'Delete event'}
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}