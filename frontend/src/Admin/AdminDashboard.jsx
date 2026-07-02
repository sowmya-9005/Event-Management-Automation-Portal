import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import EventTable from '../components/EventTable';
import VenueRequest from './VenueRequest';
import '../Admin/AdminDashboard.css';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard/admin' },
  { id: 'events', label: 'All Events', path: '/dashboard/admin/events' },
  { id: 'faculty', label: 'Faculty', path: '/dashboard/admin/faculty' },
  { id: 'venue-requests', label: 'Venue Requests', path: '/dashboard/admin/venue-requests' },
  { id: 'analytics', label: 'Analytics', path: '/dashboard/admin/analytics' },
  { id: 'calendar', label: 'Calendar', path: '/dashboard/admin/calendar' }
];

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [venueRequests, setVenueRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Derive active tab from URL
  const getCurrentTab = () => {
    const last = location.pathname.split('/').pop() || 'dashboard';
    return tabs.some(t => t.id === last) ? last : 'dashboard';
  };
  const [activeTab, setActiveTab] = useState(getCurrentTab());

  // Fetch events and faculty list
  const fetchData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const [eventsRes, facultyRes] = await Promise.all([
        api.get('/events'),
        api.get('/users', { params: { role: 'faculty' } })
      ]);
      setEvents(eventsRes.data || []);
      setFacultyList(facultyRes.data || []);
    } catch (err) {
      console.error('Failed to fetch admin data:', err.response?.data || err.message);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Fetch venue requests (admin)
  const fetchVenueRequests = useCallback(async () => {
    try {
      const res = await api.get('/venues/requests');
      setVenueRequests(res.data || []);
    } catch (e) {
      console.error('Failed to load venue requests', e.response?.data || e.message);
    }
  }, []);

  // Load venue requests when tab is opened or on first load
  useEffect(() => {
    if (activeTab === 'venue-requests') {
      fetchVenueRequests();
    }
  }, [activeTab, fetchVenueRequests]);

  const handleVenueAction = async (bookingId, action) => {
    try {
      const adminNotes = window.prompt('Add a message to notify faculty (optional):', '');
      await api.put(`/venues/requests/${bookingId}`, { status: action, adminNotes });
      // Refresh from backend to reflect latest state
      fetchVenueRequests();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to update venue request');
    }
  };

  // Sync active tab when URL changes
  useEffect(() => {
    setActiveTab(getCurrentTab());
  }, [location.pathname]);

  const handleTabChange = (tabId, path) => {
    setActiveTab(tabId);
    navigate(path);
  };

  // Approve/Reject event
  const handleApproveReject = async (eventId, status) => {
    try {
      const res = await api.put(`/events/${eventId}/status`, { status });
      setEvents(prev => prev.map(e => (e._id === eventId ? res.data : e)));
    } catch (err) {
      console.error('Failed to update event status:', err.response?.data || err.message);
    }
  };

  // Assign faculty to event
  const handleAssignFaculty = async (eventId, facultyId) => {
    try {
      const res = await api.put(`/events/${eventId}/assign-faculty`, { facultyId });
      setEvents(prev => prev.map(e => (e._id === eventId ? res.data : e)));
    } catch (err) {
      console.error('Failed to assign faculty:', err.response?.data || err.message);
    }
  };

  // Simple stats
  const stats = (() => {
    const total = events.length;
    const pending = events.filter(e => e.status === 'pending').length;
    const approved = events.filter(e => e.status === 'approved').length;
    const rejected = events.filter(e => e.status === 'rejected').length;
    const pendingVenue = venueRequests.filter(r => r.status === 'pending').length;
    return { total, pending, approved, rejected, pendingVenue };
  })();

  const pendingEvents = events.filter(e => e.status === 'pending');

  // Derived analytics
  const eventsByType = events.reduce((acc, e) => {
    const key = e.type || 'Other';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const eventsByStatus = {
    pending: stats.pending,
    approved: stats.approved,
    rejected: stats.rejected
  };

  // Additional aggregations
  const monthKey = (d) => {
    const dt = new Date(d);
    if (isNaN(dt)) return 'Unknown';
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  };
  const eventsByMonth = events.reduce((acc, e) => {
    const key = e.date ? monthKey(e.date) : 'Unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const eventsByFaculty = events.reduce((acc, e) => {
    const name = facultyList.find(f => f._id === e.facultyId)?.name || 'Unassigned';
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});

  // Helpers: CSV export and download
  const toCsv = (rows) => rows.map(r => r.map(v => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(',')).join('\n');

  const download = (content, filename, type = 'text/csv;charset=utf-8;') => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportEventsCsv = () => {
    const header = ['Name','Type','Status','Date','Faculty'];
    const rows = events.map(e => [
      e.name,
      e.type || '-',
      e.status || '-',
      e.date || '-',
      (facultyList.find(f => f._id === e.facultyId)?.name || 'Not assigned')
    ]);
    download(toCsv([header, ...rows]), 'events_report.csv');
  };

  const exportApprovedCalendarCsv = () => {
    const header = ['Date','Name','Type','Description'];
    const rows = approvedEvents.map(e => [
      (e.date || '').slice(0,10),
      e.name,
      e.type || '-',
      e.description || '-'
    ]);
    download(toCsv([header, ...rows]), 'approved_events_calendar.csv');
  };

  // Additional exports
  const exportPendingCsv = () => {
    const header = ['Name','Type','Date','Faculty'];
    const rows = events.filter(e => e.status === 'pending').map(e => [
      e.name, e.type || '-', e.date || '-', (facultyList.find(f => f._id === e.facultyId)?.name || 'Not assigned')
    ]);
    download(toCsv([header, ...rows]), 'pending_events.csv');
  };
  const exportApprovedCsv = () => {
    const header = ['Name','Type','Date','Faculty'];
    const rows = events.filter(e => e.status === 'approved').map(e => [
      e.name, e.type || '-', e.date || '-', (facultyList.find(f => f._id === e.facultyId)?.name || 'Not assigned')
    ]);
    download(toCsv([header, ...rows]), 'approved_events.csv');
  };
  const exportRejectedCsv = () => {
    const header = ['Name','Type','Date','Faculty'];
    const rows = events.filter(e => e.status === 'rejected').map(e => [
      e.name, e.type || '-', e.date || '-', (facultyList.find(f => f._id === e.facultyId)?.name || 'Not assigned')
    ]);
    download(toCsv([header, ...rows]), 'rejected_events.csv');
  };
  const exportSummaryByType = () => {
    const header = ['Type','Count'];
    const rows = Object.entries(eventsByType);
    download(toCsv([header, ...rows]), 'summary_by_type.csv');
  };
  const exportSummaryByMonth = () => {
    const header = ['Month','Count'];
    const ordered = Object.keys(eventsByMonth).sort().map(k => [k, eventsByMonth[k]]);
    download(toCsv([header, ...ordered]), 'summary_by_month.csv');
  };
  const exportSummaryByFaculty = () => {
    const header = ['Faculty','Count'];
    const rows = Object.entries(eventsByFaculty);
    download(toCsv([header, ...rows]), 'summary_by_faculty.csv');
  };

  // Simple SVG bar chart
  const BarChart = ({ data, title }) => {
    const entries = Object.entries(data);
    const values = entries.map(([, v]) => v);
    const max = Math.max(1, ...values);
    const width = 480;
    const height = 180;
    const padding = 24;
    const barGap = 12;
    const barWidth = (width - padding * 2 - barGap * (entries.length - 1)) / Math.max(1, entries.length);
    return (
      <div className="chart-container">
        <h2 className="chart-title">{title}</h2>
        <svg width={width} height={height} className="w-full">
          {entries.map(([label, value], i) => {
            const h = Math.round((value / max) * (height - padding * 2));
            const x = padding + i * (barWidth + barGap);
            const y = height - padding - h;
            return (
              <g key={label}>
                <rect x={x} y={y} width={barWidth} height={h} fill="#6366f1" rx="4" />
                <text x={x + barWidth / 2} y={height - padding + 14} textAnchor="middle" fontSize="12" fill="#374151">{label}</text>
                <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" fontSize="12" fill="#111827">{value}</text>
              </g>
            );
          })}
          {/* Axis line */}
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e5e7eb" />
        </svg>
      </div>
    );
  };

  // helpers to limit bars (e.g., top-N)
  const topEntries = (obj, n) => Object.fromEntries(
    Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n)
  );

  // Calendar data: approved events grouped by date (YYYY-MM-DD)
  const approvedEvents = events
    .filter(e => e.status === 'approved')
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const calendarGroups = approvedEvents.reduce((acc, e) => {
    const d = (e.date || '').slice(0, 10);
    acc[d] = acc[d] || [];
    acc[d].push(e);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 admin-content">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
              </div>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:items-center">
              <button
                onClick={fetchData}
                disabled={isRefreshing}
                className="p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <span className="sr-only">Refresh</span>
                <svg
                  className={`h-6 w-6 ${isRefreshing ? 'animate-spin' : ''}`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="py-10">
        <main>
          <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <div className="px-4 py-6 sm:px-0">
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="label">Total Events</div>
                      <div className="value">{stats.total}</div>
                    </div>
                    <div className="stat-card">
                      <div className="label">Pending</div>
                      <div className="value">{stats.pending}</div>
                    </div>
                    <div className="stat-card">
                      <div className="label">Approved</div>
                      <div className="value approved">{stats.approved}</div>
                    </div>
                    <div className="stat-card">
                      <div className="label">Rejected</div>
                      <div className="value rejected">{stats.rejected}</div>
                    </div>
                    <div className="stat-card">
                      <div className="label">Pending Venue Requests</div>
                      <div className="value">{stats.pendingVenue}</div>
                    </div>
                  </div>

                  <div className="content-section">
                    <div className="section-header">
                      <h2>Pending Approvals</h2>
                      <p>Review and take action on events submitted by faculty</p>
                    </div>
                    <div className="section-content">
                      {pendingEvents.length === 0 ? (
                        <div className="empty-state">
                          <div className="empty-state-icon">
                            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <p className="empty-state-text">No pending event approvals</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th>Event</th>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {pendingEvents.map(ev => (
                                <tr key={ev._id}>
                                  <td>
                                    <div className="font-medium text-gray-900">{ev.name}</div>
                                    <div className="text-sm text-muted">{ev.description || '-'}</div>
                                  </td>
                                  <td className="text-muted">{ev.date}</td>
                                  <td className="text-muted">{ev.type || '-'}</td>
                                  <td>
                                    <div className="action-buttons">
                                      <button 
                                        onClick={() => handleApproveReject(ev._id, 'approved')} 
                                        className="btn btn-success btn-sm"
                                      >
                                        Approve
                                      </button>
                                      <button 
                                        onClick={() => handleApproveReject(ev._id, 'rejected')} 
                                        className="btn btn-danger btn-sm"
                                      >
                                        Reject
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Close section-content, content-section, and dashboard container */}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'venue-requests' && (
                <div className="content-section">
                  <div className="section-header">
                    <h2>Venue Requests</h2>
                    <p>Requests submitted by faculty for venues</p>
                  </div>
                  <div className="section-content">
                    <VenueRequest />
                  </div>
                </div>
              )}

              {activeTab === 'events' && (
                <div className="content-section">
                  <div className="section-header">
                    <h2>Event Management</h2>
                    <p>Approve, reject, or assign faculty</p>
                  </div>
                  <div className="section-content">
                    <EventTable
                      events={events}
                      userRole="admin"
                      onApproveReject={handleApproveReject}
                      facultyList={facultyList}
                      onAssignFaculty={handleAssignFaculty}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'faculty' && (
                <div className="content-section">
                  <div className="section-header">
                    <h2>Faculty</h2>
                    <p>Registered faculty list</p>
                  </div>
                  <div className="section-content">
                    {facultyList.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-state-icon">
                          <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                          </svg>
                        </div>
                        <p className="empty-state-text">No faculty found</p>
                      </div>
                    ) : (
                      <ul className="faculty-list">
                        {facultyList.map((f) => (
                          <li key={f._id} className="faculty-item">
                            <div className="faculty-info">
                              <div className="faculty-name">{f.name || f.email}</div>
                              <div className="faculty-email">{f.email}</div>
                            </div>
                            <span className="status-badge approved">Faculty</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'analytics' && (
                <div className="space-y-6">
                  <div className="export-buttons">
                    <button onClick={exportEventsCsv} className="btn btn-outline">Export All Events</button>
                    <button onClick={exportPendingCsv} className="btn btn-outline">Export Pending</button>
                    <button onClick={exportApprovedCsv} className="btn btn-outline">Export Approved</button>
                    <button onClick={exportRejectedCsv} className="btn btn-outline">Export Rejected</button>
                    <button onClick={exportSummaryByType} className="btn btn-outline">Summary by Type</button>
                    <button onClick={exportSummaryByMonth} className="btn btn-outline">Summary by Month</button>
                    <button onClick={exportSummaryByFaculty} className="btn btn-outline">Summary by Faculty</button>
                  </div>
                  <BarChart data={eventsByStatus} title="Events by Status" />
                  <BarChart data={eventsByType} title="Events by Type" />
                  <BarChart data={Object.fromEntries(Object.keys(eventsByMonth).sort().map(k => [k, eventsByMonth[k]]))} title="Events by Month" />
                  <BarChart data={topEntries(eventsByFaculty, 10)} title="Top 10 Faculty by Event Count" />
                </div>
              )}

              {activeTab === 'calendar' && (
                <div className="content-section">
                  <div className="section-header">
                    <h2>Event Calendar</h2>
                    <p>Approved events grouped by date</p>
                  </div>
                  <div className="section-content">
                    <div className="flex justify-end mb-4">
                      <button onClick={exportApprovedCalendarCsv} className="btn btn-outline">Export Approved CSV</button>
                    </div>
                    {approvedEvents.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-state-icon">
                          <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <p className="empty-state-text">No approved events</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(calendarGroups).map(([date, list]) => (
                          <div key={date} className="calendar-day">
                            <div className="calendar-day-header">{date}</div>
                            <div className="calendar-events">
                              {list.map(ev => (
                                <div key={ev._id} className="calendar-event">
                                  <div className="flex justify-between items-center">
                                    <div>
                                      <div className="event-title">{ev.name}</div>
                                      <div className="event-meta">
                                        {ev.type || '-'} • {ev.description || '-'}
                                      </div>
                                    </div>
                                    <span className="status-badge approved">Approved</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}