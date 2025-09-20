import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../context/Context.jsx';
import { toast } from 'react-toastify';

const DoctorDashboard = () => {
  const { doctor, confirmAppointment, cancelAppointment } = useContext(AppContext);

  if (!doctor) return <div className="p-4">No doctor session found.</div>;

  const appointments = doctor.appointments || [];

  const handleConfirm = async (id) => {
    try {
      await confirmAppointment(id);
      toast.success('Appointment confirmed');
    } catch {
      toast.error('Failed to confirm appointment');
    }
  };

  const handleCancel = async (id) => {
    try {
      await cancelAppointment(id);
      toast.success('Appointment cancelled');
    } catch {
      toast.error('Failed to cancel appointment');
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-semibold mb-4">Welcome, Dr. {doctor.first_name}</h2>
      <h3 className="text-xl font-semibold mb-2">Your Appointments</h3>
      {appointments.length === 0 ? (
        <p>No appointments.</p>
      ) : (
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-3 py-2 border">ID</th>
              <th className="px-3 py-2 border">Date</th>
              <th className="px-3 py-2 border">Status</th>
              <th className="px-3 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt) => {
              let actions;
              if ( appt.status === 'paid') {
                actions = (
                  <>
                    <button
                      onClick={() => handleConfirm(appt.id)}
                      className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded mr-2"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => handleCancel(appt.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                    >
                      Cancel
                    </button>
                    <Link
                      to={`/doctor/appointment/${appt.id}/prescription`}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                    >
                      Add Prescription
                    </Link>

                  </>
                );
              } else if (appt.status === 'confirmed') {
                actions = (
                  <>
                   
                  </>
                );
              } else {
                actions = null;
              }

              return (
                <tr key={appt.id} className="odd:bg-white even:bg-gray-50">
                  <td className="px-3 py-2 border">{appt.id}</td>
                  <td className="px-3 py-2 border">{new Date(appt.appointment_date).toLocaleDateString()}</td>
                  <td className="px-3 py-2 border capitalize">{appt.status}</td>
                  <td className="px-3 py-2 border space-x-2">{actions}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DoctorDashboard;
