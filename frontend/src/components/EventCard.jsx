import React from "react";

export default function EventCard({ event, isRegistered, onRegister, onFeedback }) {
  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-2xl transform hover:scale-105 transition">
      <h2 className="text-2xl font-semibold text-yellow-400">{event.title}</h2>
      <p className="mt-2 text-gray-300">{event.description}</p>
      <p className="mt-2 text-sm text-gray-400">
        📅 {new Date(event.date).toLocaleDateString()} | 📍 {event.location}
      </p>

      <div className="mt-4 flex space-x-3">
        {!isRegistered ? (
          <button
            onClick={onRegister}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold"
          >
            Register
          </button>
        ) : (
          <button
            onClick={onFeedback}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold"
          >
            Give Feedback
          </button>
        )}
      </div>
    </div>
  );
}
