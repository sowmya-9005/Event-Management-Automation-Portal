// src/routes/AppRoutes.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

// Pages
import HomePage from "../pages/HomePage.jsx";
import LoginPage from "../pages/LoginPage.jsx";
import SignupPage from "../pages/SignupPage.jsx";
import StudentDashboard from "../pages/StudentDashboard.jsx";
import StudentParticipated from "../pages/StudentParticipated.jsx";
import StudentNotifications from "../pages/StudentNotifications.jsx";
import StudentCalendar from "../pages/StudentCalendar.jsx";
import StudentProfile from "../pages/StudentProfile.jsx";
import StudentResults from "../pages/StudentResults.jsx";
import FacultyDashboard from "../pages/FacultyDashboard.jsx";
import AdminDashboard from "../Admin/AdminDashboard.jsx";
import OrganizerDashboard from "../pages/OrganizerDashboard.jsx";
import EventDetailsPage from "../pages/EventDetailsPage.jsx";
import SubEventPage from "../pages/subevents/SubEventPage.jsx";
import CentralizedDashboard from "../pages/CentralizedDashboard.jsx";
import AboutPage from "../pages/AboutPage.jsx";
import ContactPage from "../pages/ContactPage.jsx";
import PaymentListPage from "../pages/PaymentListPage.jsx";
// Organizer sub-pages
import OrganizerMonitorPage from "../pages/organizer/OrganizerMonitorPage.jsx";
import EventPlanPage from "../pages/organizer/EventPlanPage.jsx";
import CreateSubEventPage from "../pages/organizer/CreateSubEventPage.jsx";
import SubEventListPage from "../pages/organizer/SubEventListPage.jsx";
import SubEventRolesPage from "../pages/organizer/SubEventRolesPage.jsx";
import OrganizerProfilePage from "../pages/organizer/OrganizerProfilePage.jsx";

// Faculty Components

import FacultyEventForm from "../Faculty/FacultyEventForm.jsx";
import FacultyCalendar from "../Faculty/FacultyCalendar.jsx";
import FacultyVenueScheduler from "../Faculty/FacultyVenueScheduler.jsx";
import FacultyProfile from "../Faculty/FacultyProfile.jsx";
import FacultyNotifications from "../Faculty/FacultyNotifications.jsx";
import FacultyCertificates from "../Faculty/FacultyCertificates.jsx";

// Faculty Layout

// CSS imports
import "../App.css";
import "../Faculty/FacultyEventForm.css";
import "../Faculty/FacultyCalendar.css";
import "../Faculty/FacultyVenueScheduler.css";
import "../Faculty/FacultyProfile.css";
import "../Faculty/FacultyNotifications.css";


export default function AppRoutes() {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored && stored !== "undefined" ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const location = useLocation();

  // Sync when localStorage changes from other tabs or programmatically
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "user") {
        try {
          const stored = localStorage.getItem("user");
          setUser(stored && stored !== "undefined" ? JSON.parse(stored) : null);
        } catch {
          setUser(null);
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Protected Route wrapper
  const ProtectedRoute = ({ children, role }) => {
    let currentUser = user;
    if (!currentUser) {
      try {
        const stored = localStorage.getItem("user");
        currentUser = stored && stored !== "undefined" ? JSON.parse(stored) : null;
      } catch {
        currentUser = null;
      }
    }
    if (!currentUser) return <Navigate to="/login" state={{ from: location }} replace />;
    if (role && currentUser.role !== role) return <Navigate to="/login" state={{ from: location }} replace />;
    return children;
  };

  // Faculty Layout wrapper
  const FacultyLayout = ({ children }) => (
    <>
      <div className="faculty-page">{children}</div>
    </>
  );

  // Centralized dashboard is public; in-page actions can gate by auth

  return (
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Public Centralized Dashboard */}
        <Route path="/dashboard/centralized" element={<CentralizedDashboard />} />

        {/* Student Dashboard */}
        <Route
          path="/dashboard/student"
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/participated"
          element={
            <ProtectedRoute role="student">
              <StudentParticipated />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/notifications"
          element={
            <ProtectedRoute role="student">
              <StudentNotifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/calendar"
          element={
            <ProtectedRoute role="student">
              <StudentCalendar />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <ProtectedRoute role="student">
              <StudentProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/results"
          element={
            <ProtectedRoute role="student">
              <StudentResults />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <ProtectedRoute role="student">
              <PaymentListPage />
            </ProtectedRoute>
          }
        />

        {/* Faculty Routes */}
        <Route
          path="/dashboard/faculty"
          element={
            <ProtectedRoute role="faculty">
              <FacultyLayout>
                <FacultyDashboard />
              </FacultyLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty/event-form"
          element={
            <ProtectedRoute role="faculty">
              <FacultyLayout>
                <FacultyEventForm />
              </FacultyLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty/calendar"
          element={
            <ProtectedRoute role="faculty">
              <FacultyLayout>
                <FacultyCalendar />
              </FacultyLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty/venue-scheduler"
          element={
            <ProtectedRoute role="faculty">
              <FacultyLayout>
                <FacultyVenueScheduler />
              </FacultyLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty/profile"
          element={
            <ProtectedRoute role="faculty">
              <FacultyLayout>
                <FacultyProfile />
              </FacultyLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty/notifications"
          element={
            <ProtectedRoute role="faculty">
              <FacultyLayout>
                <FacultyNotifications />
              </FacultyLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty/certificates"
          element={
            <ProtectedRoute role="faculty">
              <FacultyLayout>
                <FacultyCertificates />
              </FacultyLayout>
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/events"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/faculty"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/analytics"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/venue-requests"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/venues"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/calendar"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Organizer Dashboard */}
        <Route
          path="/dashboard/organizer"
          element={
            <ProtectedRoute role="organizer">
              <OrganizerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Organizer sub-event routes */}
        <Route
          path="/organizer/monitor"
          element={
            <ProtectedRoute role="organizer">
              <OrganizerMonitorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/profile"
          element={
            <ProtectedRoute role="organizer">
              <OrganizerProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/calendar"
          element={
            <ProtectedRoute role="organizer">
              <FacultyLayout>
                <FacultyCalendar />
              </FacultyLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/events/:id/plan"
          element={
            <ProtectedRoute role="organizer">
              <EventPlanPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/events/:id/:category/new"
          element={
            <ProtectedRoute role="organizer">
              <CreateSubEventPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/events/:id/subevents"
          element={
            <ProtectedRoute role="organizer">
              <SubEventListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/subevents/:id/roles"
          element={
            <ProtectedRoute role="organizer">
              <SubEventRolesPage />
            </ProtectedRoute>
          }
        />

        {/* Event Pages */}
        <Route path="/events/:id" element={<EventDetailsPage />} />
        <Route path="/subevents/:id" element={<SubEventPage />} />

        {/* Catch-all 404 */}
        <Route
          path="*"
          element={
            <div className="text-center mt-32 text-gray-200">
              <h1 className="text-5xl font-bold text-red-500 mb-4">404</h1>
              <p>Page Not Found</p>
              <a
                href="/"
                className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Go Home
              </a>
            </div>
          }
        />
      </Routes>
  );
}