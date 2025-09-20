import React from 'react';
import { useNavigate } from 'react-router-dom';

const Banner = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-blue-600 py-12 px-4 mb-12 text-white">
      <div className="max-w-5xl mx-auto text-center">
        <h1 className="text-3xl md:text-5xl font-bold mb-4">
          Your Health, Our Priority
        </h1>
        <p className="text-lg md:text-xl mb-6">
          Find trusted doctors and book appointments instantly. Quality care is just a click away.
        </p>
        <button
          onClick={() => navigate("/doctors")}
          className="bg-white text-blue-600 hover:bg-gray-100 font-semibold px-6 py-3 rounded-lg transition"
        >
          Book Appointment
        </button>
      </div>
    </div>
  );
};

export default Banner;
