// src/pages/CentralizedDashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const CATEGORIES = ["technical", "sports", "cultural", "FDP", "CRT"];
const STATES = ["upcoming", "ongoing", "past"];

// Professional Light Theme CSS Styles
const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
    padding: '24px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  card: {
    background: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.08)',
    overflow: 'hidden',
    width: '100%',
    maxWidth: '1200px'
  },
  header: {
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    padding: '32px 24px',
    color: 'white'
  },
  approvedCard: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    height: '100%'
  },
  statsCard: {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '12px',
    padding: '20px',
    color: 'white'
  },
  btn: {
    padding: '12px 20px',
    border: 'none',
    borderRadius: '10px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    minHeight: '44px',
    fontFamily: 'inherit'
  },
  btnPrimary: {
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    color: 'white',
    boxShadow: '0 2px 12px rgba(59, 130, 246, 0.3)'
  },
  btnSecondary: {
    background: 'white',
    color: '#475569',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
  },
  formInput: {
    background: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '12px 16px',
    color: '#1e293b',
    fontSize: '0.9rem',
    transition: 'all 0.3s ease',
    minHeight: '44px',
    fontFamily: 'inherit',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
  },
  textMuted: {
    color: '#64748b',
    fontStyle: 'italic'
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '700',
    marginBottom: '8px',
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text'
  },
  subtitle: {
    fontSize: '1.1rem',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: '0'
  },
  cardTitle: {
    fontSize: '1.2rem',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '12px',
    lineHeight: '1.4'
  },
  cardMeta: {
    fontSize: '0.9rem',
    color: '#64748b',
    lineHeight: '1.5'
  },
  section: {
    padding: '24px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  tag: {
    background: '#f1f5f9',
    color: '#475569',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '500',
    border: '1px solid #e2e8f0'
  },
  stateIndicator: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
    background: '#f8fafc',
    border: '1px solid #e2e8f0'
  }
};

function getStateForEvent(e) {
  const now = new Date();
  const dt = e?.date ? new Date(e.date) : null;
  if (!dt || isNaN(dt.getTime())) return "upcoming";
  const start = dt;
  const end = e.endDate ? new Date(e.endDate) : null;
  if (end && !isNaN(end.getTime())) {
    if (now < start) return "upcoming";
    if (now > end) return "past";
    return "ongoing";
  } else {
    const nextDay = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    if (now < start) return "upcoming";
    if (now > nextDay) return "past";
    return "ongoing";
  }
}

function getTypeColor(type) {
  const t = (type || "").toLowerCase();
  if (t.includes("workshop")) return { bg: "#ecfdf5", text: "#065f46", border: "#a7f3d0" };
  if (t.includes("meeting")) return { bg: "#faf5ff", text: "#5b21b6", border: "#c4b5fd" };
  if (t.includes("lecture") || t.includes("technical")) return { bg: "#eff6ff", text: "#1e40af", border: "#93c5fd" };
  if (t.includes("exam") || t.includes("sports")) return { bg: "#fef2f2", text: "#991b1b", border: "#fca5a5" };
  if (t.includes("cultural")) return { bg: "#fffbeb", text: "#92400e", border: "#fcd34d" };
  return { bg: "#f8fafc", text: "#475569", border: "#e2e8f0" };
}

function getStateColor(state) {
  switch (state) {
    case "upcoming": return { bg: "#dbeafe", text: "#1e40af" };
    case "ongoing": return { bg: "#dcfce7", text: "#166534" };
    case "past": return { bg: "#f3f4f6", text: "#374151" };
    default: return { bg: "#f3f4f6", text: "#374151" };
  }
}

export default function CentralizedDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("technical");
  const [stateTab, setStateTab] = useState("upcoming");
  const [query, setQuery] = useState("");
  const [user, setUser] = useState(null);
  const [notifCount, setNotifCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [sortBy, setSortBy] = useState("dateAsc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [viewMode, setViewMode] = useState("grid");
  const [feedbacks, setFeedbacks] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/events");
        setEvents(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    try {
      const stored = localStorage.getItem("user");
      if (stored && stored !== "undefined") setUser(JSON.parse(stored));
    } catch {}

    load();
  }, []);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const cnt = await api.get("/notifications/notifications/unread-count");
        setNotifCount(cnt.data?.count || 0);
      } catch {}
      try {
        const list = await api.get("/notifications/faculty/notifications");
        setNotifications(Array.isArray(list.data) ? list.data.slice(0, 5) : []);
      } catch {}
    };
    if (user) fetchNotifs();
  }, [user]);

  useEffect(() => {
    const loadFeedbacks = async () => {
      try {
        const res = await api.get("/feedback/recent");
        setFeedbacks(Array.isArray(res.data) ? res.data : []);
      } catch {}
    };
    loadFeedbacks();
  }, []);

  const filtered = useMemo(() => {
    const catNorm = (category || "").toLowerCase();
    let list = (events || []).filter((e) => {
      const type = (e.type || e.category || "").toLowerCase();
      const st = getStateForEvent(e);
      return type.includes(catNorm) && st === stateTab;
    });
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((e) =>
        (e.name || e.title || "").toLowerCase().includes(q) || (e.description || "").toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      const na = (a.name || a.title || "").toLowerCase();
      const nb = (b.name || b.title || "").toLowerCase();
      const da = a?.date ? new Date(a.date).getTime() : 0;
      const db = b?.date ? new Date(b.date).getTime() : 0;
      if (sortBy === "nameAsc") return na.localeCompare(nb);
      if (sortBy === "nameDesc") return nb.localeCompare(na);
      if (sortBy === "dateDesc") return db - da;
      return da - db;
    });
    return list;
  }, [events, category, stateTab, query, sortBy]);

  const stats = useMemo(() => {
    const catNorm = (category || "").toLowerCase();
    const list = (events || []).filter((e) => (e.type || e.category || "").toLowerCase().includes(catNorm));
    const up = list.filter((e) => getStateForEvent(e) === "upcoming").length;
    const on = list.filter((e) => getStateForEvent(e) === "ongoing").length;
    const pa = list.filter((e) => getStateForEvent(e) === "past").length;
    return { total: list.length, upcoming: up, ongoing: on, past: pa };
  }, [events, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header Section */}
        <div style={styles.header}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "20px", flexWrap: "wrap" }}>
            <div style={{ flex: 1 }}>
              <h1 style={styles.title}>Centralized Event Dashboard</h1>
              <p style={styles.subtitle}>Discover, filter and track events across categories</p>
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              <a href="/faculty/calendar" style={{...styles.btn, ...styles.btnSecondary}}>Calendar</a>
              <a href="/faculty/venue-scheduler" style={{...styles.btn, ...styles.btnSecondary}}>Venue Scheduler</a>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginTop: "32px" }}>
            <div style={styles.statsCard}>
              <div style={{ fontSize: "0.9rem", opacity: 0.9, marginBottom: "8px" }}>Total Events</div>
              <div style={{ fontSize: "2rem", fontWeight: "700" }}>{stats.total}</div>
            </div>
            <div style={styles.statsCard}>
              <div style={{ fontSize: "0.9rem", opacity: 0.9, marginBottom: "8px" }}>Upcoming</div>
              <div style={{ fontSize: "2rem", fontWeight: "700" }}>{stats.upcoming}</div>
            </div>
            <div style={styles.statsCard}>
              <div style={{ fontSize: "0.9rem", opacity: 0.9, marginBottom: "8px" }}>Ongoing</div>
              <div style={{ fontSize: "2rem", fontWeight: "700" }}>{stats.ongoing}</div>
            </div>
            <div style={styles.statsCard}>
              <div style={{ fontSize: "0.9rem", opacity: 0.9, marginBottom: "8px" }}>Past Events</div>
              <div style={{ fontSize: "2rem", fontWeight: "700" }}>{stats.past}</div>
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div style={{...styles.section, borderBottom: '1px solid #e2e8f0'}}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)} 
                style={{...styles.formInput, minWidth: "160px"}}
              >
                <option value="dateAsc">Sort: Date ↑</option>
                <option value="dateDesc">Sort: Date ↓</option>
                <option value="nameAsc">Sort: Name A→Z</option>
                <option value="nameDesc">Sort: Name Z→A</option>
              </select>
              <select 
                value={pageSize} 
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} 
                style={{...styles.formInput, minWidth: "120px"}}
              >
                <option value={6}>6 per page</option>
                <option value={8}>8 per page</option>
                <option value={12}>12 per page</option>
                <option value={24}>24 per page</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button 
                style={viewMode === "grid" ? {...styles.btn, ...styles.btnPrimary} : {...styles.btn, ...styles.btnSecondary}} 
                onClick={() => setViewMode("grid")}
              >
                Grid View
              </button>
              <button 
                style={viewMode === "list" ? {...styles.btn, ...styles.btnPrimary} : {...styles.btn, ...styles.btnSecondary}} 
                onClick={() => setViewMode("list")}
              >
                List View
              </button>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div style={{...styles.section, borderBottom: '1px solid #e2e8f0'}}>
          <div style={{ marginBottom: "16px" }}>
            <h3 style={{ color: "#1e293b", marginBottom: "12px", fontSize: "1.1rem", fontWeight: "600" }}>Categories</h3>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  style={category === c ? {...styles.btn, ...styles.btnPrimary} : {...styles.btn, ...styles.btnSecondary}}
                  onClick={() => { setCategory(c); setPage(1); }}
                >
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* State Tabs */}
          <div>
            <h3 style={{ color: "#1e293b", marginBottom: "12px", fontSize: "1.1rem", fontWeight: "600" }}>Event Status</h3>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {STATES.map((s) => (
                <button
                  key={s}
                  style={stateTab === s ? {...styles.btn, ...styles.btnPrimary} : {...styles.btn, ...styles.btnSecondary}}
                  onClick={() => { setStateTab(s); setPage(1); }}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search Section */}
        <div style={{...styles.section, borderBottom: '1px solid #e2e8f0'}}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
            <input
              placeholder="Search events by name or description..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              style={{...styles.formInput, flex: "1", maxWidth: "400px"}}
            />
            <div style={styles.cardMeta}>
              Showing {paginated.length} of {filtered.length} events
            </div>
          </div>
        </div>

        {/* Live Updates & Notifications */}
        {user && (
          <div style={{...styles.section, borderBottom: '1px solid #e2e8f0'}}>
            <div style={styles.approvedCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
                <div>
                  <h3 style={styles.cardTitle}>Live Updates</h3>
                  <p style={styles.cardMeta}>Unread notifications: <strong>{notifCount}</strong></p>
                </div>
              </div>
              <div style={styles.list}>
                {notifications.map((n) => (
                  <div key={n._id} style={{ 
                    padding: "12px", 
                    background: "#f8fafc", 
                    borderRadius: "8px", 
                    border: "1px solid #e2e8f0" 
                  }}>
                    <div style={{ color: "#1e293b", fontWeight: "500" }}>
                      {n.title || n.message || "Update"}
                    </div>
                    {n.createdAt && (
                      <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "4px" }}>
                        {new Date(n.createdAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                ))}
                {notifications.length === 0 && (
                  <div style={{ textAlign: "center", padding: "20px", ...styles.textMuted }}>
                    No recent updates
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Recent Feedbacks */}
        {feedbacks.length > 0 && (
          <div style={{...styles.section, borderBottom: '1px solid #e2e8f0'}}>
            <div style={styles.approvedCard}>
              <h3 style={styles.cardTitle}>Recent Feedback</h3>
              <div style={{ display: "grid", gap: "12px" }}>
                {feedbacks.slice(0, 4).map((f) => (
                  <div key={f._id} style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "flex-start",
                    padding: "12px",
                    background: "#f8fafc",
                    borderRadius: "8px"
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                        <span style={{ fontWeight: "600", color: "#1e293b" }}>
                          {f.event?.name || "Event"}
                        </span>
                        <span style={{ color: "#64748b", fontSize: "0.9rem" }}>
                          • {f.student?.name || "Student"}
                        </span>
                      </div>
                      <p style={{ margin: 0, color: "#475569", fontSize: "0.9rem", lineHeight: "1.4" }}>
                        {f.feedbackText}
                      </p>
                    </div>
                    <div style={{ 
                      background: "#1e293b", 
                      color: "white", 
                      padding: "6px 10px", 
                      borderRadius: "12px", 
                      fontSize: "0.8rem",
                      fontWeight: "600",
                      minWidth: "60px",
                      textAlign: "center"
                    }}>
                      ⭐ {f.rating || 0}/5
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Events Section */}
        <div style={styles.section}>
          {loading ? (
            <div style={styles.grid}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{...styles.approvedCard, opacity: 0.6 }}>
                  <div style={{ background: "#f1f5f9", height: "24px", borderRadius: "6px", marginBottom: "12px" }} />
                  <div style={{ background: "#f1f5f9", height: "16px", borderRadius: "6px", marginBottom: "8px" }} />
                  <div style={{ background: "#f1f5f9", height: "16px", borderRadius: "6px", width: "70%" }} />
                </div>
              ))}
            </div>
          ) : error ? (
            <div style={{ 
              textAlign: "center", 
              padding: "40px", 
              color: "#dc2626",
              background: "#fef2f2",
              borderRadius: "12px",
              border: "1px solid #fecaca"
            }}>
              <div style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "8px" }}>Error Loading Events</div>
              <div style={{ color: "#991b1b" }}>{error}</div>
            </div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === "grid" ? (
                <div style={styles.grid}>
                  {paginated.map((e) => {
                    const typeColor = getTypeColor(e.type || e.category);
                    const stateColor = getStateColor(getStateForEvent(e));
                    return (
                      <div
                        key={e._id}
                        style={{
                          ...styles.approvedCard,
                          background: typeColor.bg,
                          border: `2px solid ${typeColor.border}`,
                          cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-4px)';
                          e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.12)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                        }}
                        onClick={() => {
                          if (user) navigate(`/events/${e._id}`);
                          else navigate(`/login?redirect=${encodeURIComponent(`/events/${e._id}`)}`);
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                          <h4 style={{...styles.cardTitle, color: typeColor.text, margin: 0, flex: 1 }}>
                            {e.name || e.title}
                          </h4>
                          <div style={{ 
                            ...styles.stateIndicator,
                            background: stateColor.bg,
                            color: stateColor.text
                          }}>
                            {getStateForEvent(e)}
                          </div>
                        </div>
                        
                        <div style={{ marginBottom: "16px" }}>
                          <div style={{...styles.tag, display: 'inline-block', marginBottom: '8px' }}>
                            {(e.type || e.category || "general").toString()}
                          </div>
                        </div>

                        <div style={{...styles.cardMeta, color: typeColor.text, marginBottom: "16px" }}>
                          {e.date ? new Date(e.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          }) : "Date not set"}
                        </div>

                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            style={{...styles.btn, ...styles.btnPrimary, flex: 1 }}
                            onClick={(event) => {
                              event.stopPropagation();
                              if (user) navigate(`/events/${e._id}`);
                              else navigate(`/login?redirect=${encodeURIComponent(`/events/${e._id}`)}`);
                            }}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* List View */
                <div style={styles.list}>
                  {paginated.map((e) => {
                    const typeColor = getTypeColor(e.type || e.category);
                    const stateColor = getStateColor(getStateForEvent(e));
                    return (
                      <div
                        key={e._id}
                        style={{
                          ...styles.approvedCard,
                          display: "grid",
                          gridTemplateColumns: "1.5fr 1fr 0.8fr auto",
                          gap: "16px",
                          alignItems: "center",
                          background: typeColor.bg,
                          border: `2px solid ${typeColor.border}`,
                          cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateX(4px)';
                          e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.08)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateX(0)';
                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                        }}
                        onClick={() => {
                          if (user) navigate(`/events/${e._id}`);
                          else navigate(`/login?redirect=${encodeURIComponent(`/events/${e._id}`)}`);
                        }}
                      >
                        <div>
                          <div style={{...styles.cardTitle, color: typeColor.text, margin: 0 }}>
                            {e.name || e.title}
                          </div>
                          <div style={{...styles.tag, marginTop: '4px' }}>
                            {(e.type || e.category || "general").toString()}
                          </div>
                        </div>
                        <div style={{...styles.cardMeta, color: typeColor.text }}>
                          {e.date ? new Date(e.date).toLocaleDateString() : "—"}
                        </div>
                        <div style={{ 
                          ...styles.stateIndicator,
                          background: stateColor.bg,
                          color: stateColor.text,
                          justifySelf: 'start'
                        }}>
                          {getStateForEvent(e)}
                        </div>
                        <button 
                          style={{...styles.btn, ...styles.btnSecondary}}
                          onClick={(event) => {
                            event.stopPropagation();
                            if (user) navigate(`/events/${e._id}`);
                            else navigate(`/login?redirect=${encodeURIComponent(`/events/${e._id}`)}`);
                          }}
                        >
                          View
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
              
              {filtered.length === 0 && (
                <div style={{ 
                  textAlign: "center", 
                  padding: "60px 20px",
                  color: "#64748b"
                }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "8px" }}>No events found</div>
                  <p style={{ margin: 0 }}>Try adjusting your filters or search terms</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Pagination */}
        {!loading && filtered.length > 0 && (
          <div style={{ 
            ...styles.section, 
            borderTop: '1px solid #e2e8f0',
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center" 
          }}>
            <div style={styles.cardMeta}>
              Page {currentPage} of {pageCount} • {filtered.length} total events
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button 
                style={{...styles.btn, ...styles.btnSecondary}}
                disabled={currentPage <= 1} 
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <button 
                style={{...styles.btn, ...styles.btnSecondary}}
                disabled={currentPage >= pageCount} 
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}