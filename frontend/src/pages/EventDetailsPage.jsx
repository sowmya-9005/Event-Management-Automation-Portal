// src/pages/EventDetailsPage.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function EventDetailsPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const event = state?.event;

  if (!event)
    return (
      <p className="text-center mt-20 text-red-500 text-lg font-semibold">
        No event data found.
      </p>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-100 to-green-100 p-6 md:p-12">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden transform transition-all hover:scale-105">
        {/* Event Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-8 text-white text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-wide">
            {event.name}
          </h1>
          <p className="mt-2 text-lg md:text-xl font-medium">
            {event.date ? `📅 ${event.date}` : ""}
          </p>
        </div>

        {/* Event Description */}
        <div className="p-8">
          <p className="text-gray-700 text-lg md:text-xl mb-6 leading-relaxed">
            {event.description}
          </p>

          <div className="flex justify-center">
            <button
              onClick={() => navigate(`/subevents/${event.id}`, { state: { event } })}
              className="bg-gradient-to-r from-green-400 to-teal-500 hover:from-teal-500 hover:to-green-400 text-white font-bold py-3 px-6 rounded-full shadow-lg hover:shadow-2xl transition transform hover:scale-105"
            >
              View & Register Sub Events
            </button>
          </div>
        </div>

        {/* Optional Features Section */}
        <div className="p-6 bg-gray-50 border-t border-gray-200">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Event Highlights
          </h3>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Multiple exciting sub-events</li>
            <li>Fun and engaging activities</li>
            <li>Prizes and recognition for winners</li>
          </ul>
        </div>
      </div>
    </div>
  );
}