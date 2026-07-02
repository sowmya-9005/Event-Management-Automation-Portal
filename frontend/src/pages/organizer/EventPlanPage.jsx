// src/pages/organizer/EventPlanPage.jsx
import React from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function EventPlanPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const categories = [
    { key: "cultural", label: "Cultural", desc: "Dance, Music, Drama, etc." },
    { key: "sports", label: "Sports", desc: "Football, Basketball, Races, etc." },
    { key: "technical", label: "Technical", desc: "Coding, Hackathons, Workshops, etc." },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">Choose Sub-Event Category</h1>
        <p className="text-gray-300 text-center mb-8">Select a category to add a sub-event under the approved event.</p>
        <div className="grid md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => navigate(`/organizer/events/${id}/${cat.key}/new`)}
              className="rounded-2xl bg-gray-800 hover:bg-gray-700 p-6 text-left transition border border-gray-700 hover:border-gray-500"
            >
              <div className="text-xl font-semibold">{cat.label}</div>
              <div className="text-sm text-gray-400 mt-2">{cat.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
