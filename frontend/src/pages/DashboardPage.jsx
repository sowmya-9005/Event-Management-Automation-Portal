import { motion } from "framer-motion";
import { FaUser, FaWallet, FaBell, FaCalendarAlt, FaTrash, FaEdit } from "react-icons/fa";
import { useState, useEffect } from "react";
import api from "../api/axios";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch user info and events
  useEffect(() => {
    const fetchData = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        setUser(storedUser);

        const res = await api.get("/events");
        let allEvents = res.data;

        // Filter events based on role
        if (storedUser.role === "faculty") {
          allEvents = allEvents.filter((e) => e.createdBy._id === storedUser._id);
        } else if (storedUser.role === "student") {
          allEvents = allEvents.filter((e) => e.status === "Approved");
        } else if (storedUser.role === "organizer") {
          allEvents = allEvents.filter((e) => e.createdBy._id === storedUser._id);
        }

        setEvents(allEvents);
      } catch (err) {
        console.error(err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Approve event (Admin only)
  const approveEvent = async (id, status) => {
    try {
      await api.put(`/events/${id}/status`, { status });
      setEvents((prev) =>
        prev.map((e) => (e._id === id ? { ...e, status } : e))
      );
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  // Register for event (Student only)
  const registerEvent = async (id) => {
    try {
      await api.post(`/events/${id}/register`);
      alert("Registered successfully!");
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  if (loading) return <p className="text-center text-white mt-20">Loading...</p>;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <motion.h1 className="text-4xl font-bold mb-10 text-center">
        {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} Dashboard
      </motion.h1>

      {/* Events Table */}
      <div className="bg-gray-800/70 backdrop-blur-lg rounded-2xl p-8 shadow-xl">
        <h2 className="text-2xl font-semibold mb-6">Events</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-600">
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Attendees</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event._id} className="border-b border-gray-700 hover:bg-gray-700 transition">
                  <td className="py-3 px-4">{event.title}</td>
                  <td className="py-3 px-4">{event.date}</td>
                  <td className="py-3 px-4">{event.attendees?.length || 0}</td>
                  <td className="py-3 px-4">{event.status}</td>
                  <td className="py-3 px-4 flex justify-center gap-2">
                    {/* Admin Approve/Reject */}
                    {user.role === "admin" && event.status === "Pending" && (
                      <>
                        <button
                          className="bg-green-500 p-2 rounded-full hover:bg-green-600"
                          onClick={() => approveEvent(event._id, "Approved")}
                        >
                          Approve
                        </button>
                        <button
                          className="bg-red-500 p-2 rounded-full hover:bg-red-600"
                          onClick={() => approveEvent(event._id, "Rejected")}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {/* Student Register */}
                    {user.role === "student" && event.status === "Approved" && (
                      <button
                        className="bg-blue-500 p-2 rounded-full hover:bg-blue-600"
                        onClick={() => registerEvent(event._id)}
                      >
                        Register
                      </button>
                    )}

                    {/* Faculty Track Participants */}
                    {user.role === "faculty" && (
                      <button className="bg-yellow-500 p-2 rounded-full hover:bg-yellow-600">
                        Track
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
