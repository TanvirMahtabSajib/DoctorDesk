import React, { useContext } from 'react';
import { AppContext } from '../context/Context.jsx';

const DoctorProfile = () => {
  const { doctor } = useContext(AppContext);

  if (!doctor) return <div className="p-4">No doctor session found.</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8 flex items-center gap-6">
          <img
            src={doctor.image_url}
            alt="Profile"
            className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
          />
          <div>
            <h1 className="text-3xl font-bold text-white">
              Dr. {doctor.first_name} {doctor.last_name}
            </h1>
            <p className="text-white mt-1">{doctor.email}</p>
          </div>
        </div>

        {/* Profile content */}
        <div className="p-6 space-y-6">
          {/* Contact & Fees */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-gray-700">
              <span className="font-semibold">Phone:</span> {doctor.phone}
            </div>
            <div className="text-gray-700">
              <span className="font-semibold">Availability:</span> {doctor.availability ? 'Available' : 'Not Available'}
            </div>
            <div className="text-gray-700">
              <span className="font-semibold">Fees:</span> BDT {doctor.fees}
            </div>
          </div>

          {/* Specializations */}
          <div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Specializations & Credentials</h2>
            {doctor.specializations && doctor.specializations.length > 0 ? (
              <ul className="list-disc list-inside space-y-1">
                {doctor.specializations.map((spec, idx) => (
                  <li key={idx} className="text-gray-700">
                    <span className="font-semibold">{spec.name}</span> &mdash; {spec.degree}
                    {spec.institution && <span> from {spec.institution}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No specialization data</p>
            )}
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <p className="text-3xl font-bold text-blue-600">
                {doctor.stats?.lastMonthAppointments ?? 0}
              </p>
              <p className="text-gray-600">Appointments Last Month</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <p className="text-3xl font-bold text-blue-600">
                {doctor.stats?.totalPatients ?? 0}
              </p>
              <p className="text-gray-600">Total Patients</p>
            </div>
          </div>

          {/* Chambers & Rooms */}
          <div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Chambers & Rooms</h2>
            {doctor.chambers && doctor.chambers.length > 0 ? (
              <ul className="list-disc list-inside space-y-1">
                {doctor.chambers.map((c, idx) => (
                  <li key={idx} className="text-gray-700">
                    <span className="font-medium">{c.name}</span> &mdash; Room {c.room_no}, {c.address}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No chamber assignments</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;
