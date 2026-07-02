import React, { useState } from "react";
import api from "../api/axios";

export default function FeedbackModal({ event, onClose }) {
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(5);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/feedback/${event._id}`, { feedback, rating });
      alert("✅ Feedback submitted successfully!");
      onClose();
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-2xl w-96">
        <h2 className="text-xl font-bold mb-4 text-yellow-400">
          Feedback for {event.title}
        </h2>
        <form onSubmit={handleSubmit}>
          <textarea
            className="w-full p-2 rounded-lg bg-gray-700 text-white mb-3"
            placeholder="Write your feedback..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            required
          />
          <div className="mb-3">
            <label className="block mb-1">Rating: ⭐ {rating}</label>
            <input
              type="range"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="flex justify-between">
            <button
              type="submit"
              className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg font-semibold"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
