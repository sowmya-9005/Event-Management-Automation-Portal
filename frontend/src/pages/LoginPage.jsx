// src/pages/LoginPage.jsx
import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { motion } from "framer-motion";
import { FaUser, FaLock } from "react-icons/fa";

export default function LoginPage({ setUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const redirectTo = useMemo(() => {
    try {
      const params = new URLSearchParams(location.search);
      const r = params.get("redirect");
      return r && r.startsWith("/") ? r : null;
    } catch {
      return null;
    }
  }, [location.search]);

  const fromState = useMemo(() => {
    const stateFrom = location.state && location.state.from;
    if (!stateFrom) return null;
    const path = typeof stateFrom === "string" ? stateFrom : stateFrom.pathname || "/";
    const search = typeof stateFrom === "string" ? "" : stateFrom.search || "";
    return path + search;
  }, [location.state]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post(
        "/auth/login",
        formData
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      if (typeof setUser === "function") setUser(res.data.user);

      const role = res.data.user.role;
      setSuccess("Logged in successfully");
      setTimeout(() => {
        if (redirectTo) {
          navigate(redirectTo);
          return;
        }
        if (fromState && fromState.startsWith("/")) {
          navigate(fromState, { replace: true });
          return;
        }
        if (role === "admin") navigate("/dashboard/admin");
        else if (role === "faculty") navigate("/dashboard/faculty");
        else if (role === "student") navigate("/dashboard/student");
        else if (role === "organizer") navigate("/dashboard/organizer");
        else navigate("/dashboard/centralized");
      }, 800);
    } catch (err) {
      setError(err.response?.data?.message || "Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-500 via-teal-500 to-cyan-600 p-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10 transform transition-transform hover:scale-105"
      >
        <h1 className="text-4xl font-extrabold text-gray-900 text-center mb-6 drop-shadow-md">
          Login
        </h1>

        {(error || success) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`p-3 rounded-md mb-4 text-center font-semibold ${error ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}
          >
            {error || success}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email */}
          <div className="relative">
            <FaUser className="absolute left-3 top-3 text-gray-400" />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 transition shadow-sm"
              required
            />
          </div>

          {/* Password */}
          <div className="relative">
            <FaLock className="absolute left-3 top-3 text-gray-400" />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 transition shadow-sm"
              required
            />
          </div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white font-bold rounded-xl shadow-lg transition transform"
          >
            {loading ? "Logging in..." : "Login"}
          </motion.button>
        </form>

        {/* Signup Link */}
        <p className="mt-6 text-center text-gray-500">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="text-green-600 font-semibold hover:underline hover:text-green-700 transition"
          >
            Sign Up
          </Link>
        </p>

        {/* Footer */}
        <motion.div
          className="mt-6 text-center text-sm text-gray-400 opacity-80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          © 2025 EventMate.
        </motion.div>
      </motion.div>
    </div>
  );
}
