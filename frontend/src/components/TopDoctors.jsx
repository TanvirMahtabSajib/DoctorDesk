import React, { useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/context";

const TopDoctors = () => {
  const navigate = useNavigate();
  const { doctors } = useContext(AppContext);

  const topDoctors = useMemo(() => {
    return doctors
      .slice()
      .sort((a, b) => (b.appointment_count || 0) - (a.appointment_count || 0))
      .slice(0, 10);
  }, [doctors]);

  const scrollToTop = () => window.scrollTo(0, 0);

  return (
    <div className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Top Doctors to Book
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            These specialists have the highest number of booked appointments
          </p>
        </div>

        {/* Top Doctors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {topDoctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border rounded-lg p-4 hover:shadow-lg cursor-pointer flex flex-col"
              onClick={() => {
                navigate(`/appointment/${doc.id}`);
                scrollToTop();
              }}
            >
              <img
                src={doc.image}
                alt={`${doc.first_name} ${doc.last_name}`}
                className="w-full h-48 object-cover rounded mb-4 bg-gray-100"
              />
              <h3 className="font-semibold text-lg text-gray-800 mb-1 text-center">
                Dr. {doc.first_name} {doc.last_name}
              </h3>
              <p className="text-sm text-gray-500 text-center italic mb-3">
                {(doc.degrees && doc.degrees[0]) ? doc.degrees[0].toUpperCase() : (doc.degree || "N/A")}<br/>
                {doc.specialties?.[0]?.name || "No Specialty"}
              </p>
              <div className="text-sm text-gray-600 space-y-1 flex-1">
                <p>
                  <span className="font-medium">Email:</span> {doc.email}
                </p>
                <p>
                  <span className="font-medium">Phone:</span> {doc.phone}
                </p>
                <p>
                  <span className="font-medium">Fees:</span> ৳ {doc.fees || 500}
                </p>
              </div>
              <div className="mt-4 text-center">
                <span
                  className={`inline-block px-3 py-1 text-xs rounded-full font-medium ${
                    doc.availability
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {doc.availability ? "Available" : "Not Available"}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* View More Button */}
        <div className="text-center mt-12">
          <button
            onClick={() => {
              navigate("/doctors");
              scrollToTop();
            }}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
          >
            View More Doctors →
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopDoctors;