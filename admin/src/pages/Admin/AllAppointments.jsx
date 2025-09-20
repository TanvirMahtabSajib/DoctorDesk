import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext.jsx';

/*
 * Displays a list of all appointments and allows the admin to update
 * the status/reason or delete an appointment. Each appointment shows
 * user and doctor details along with the scheduled date and timeslot.
 */
export default function AllAppointments() {
  const { appointments, getAllAppointments, updateAppointmentStatus, deleteAppointment } = useAdmin();
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState('');
  const [reason, setReason] = useState('');

  // Load appointments on mount
  useEffect(() => {
    getAllAppointments();
  }, []);

  const beginEdit = (appt) => {
    setEditingId(appt.id);
    setStatus(appt.status);
    setReason(appt.reason || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setStatus('');
    setReason('');
  };

  const saveEdit = async (id) => {
    await updateAppointmentStatus(id, status, reason);
    cancelEdit();
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Appointments</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-3 py-2 border">Patient</th>
              <th className="px-3 py-2 border">Doctor</th>
              <th className="px-3 py-2 border">Date</th>
              <th className="px-3 py-2 border">Timeslot</th>
              <th className="px-3 py-2 border">Status</th>
              <th className="px-3 py-2 border">Reason</th>
              <th className="px-3 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt) => (
              <tr key={appt.id} className="odd:bg-white even:bg-gray-50">
                <td className="px-3 py-2 border">
                  {appt.user_name} <br />
                  <span className="text-sm text-gray-600">{appt.user_phone}</span>
                </td>
                <td className="px-3 py-2 border">
                  {appt.doctor_first_name} {appt.doctor_last_name}
                </td>
                <td className="px-3 py-2 border">{appt.appointment_date}</td>
                <td className="px-3 py-2 border">
                  {appt.day_of_week}, {appt.start_time}–{appt.end_time} <br />
                  <span className="text-sm text-gray-600">{appt.chamber_name}</span>
                </td>
                <td className="px-3 py-2 border">
                  {editingId === appt.id ? (
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="border rounded px-2 py-1"
                    >
                      {['Pending', 'Paid', 'Completed', 'Cancelled'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span>{appt.status}</span>
                  )}
                </td>
                <td className="px-3 py-2 border">
                  {editingId === appt.id ? (
                    <input
                      type="text"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="border rounded px-2 py-1 w-full"
                    />
                  ) : (
                    <span>{appt.reason || '—'}</span>
                  )}
                </td>
                <td className="px-3 py-2 border space-x-2 whitespace-nowrap">
                  {editingId === appt.id ? (
                    <>
                      <button
                        onClick={() => saveEdit(appt.id)}
                        className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="bg-gray-400 hover:bg-gray-500 text-white px-2 py-1 rounded"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => beginEdit(appt)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteAppointment(appt.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center py-4">
                  No appointments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
