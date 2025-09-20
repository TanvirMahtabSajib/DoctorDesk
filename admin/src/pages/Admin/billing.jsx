import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext.jsx';

export default function BillingList() {
  const {
    billing,
    getBilling,
    addBilling,
    updateBilling,
    deleteBilling,
    appointments,
    getAllAppointments,
  } = useAdmin();

  const [newBill, setNewBill] = useState({
    appointmentId: '',
    amount: '',
    billedOn: '',
    paidOn: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState({
    appointmentId: '',
    amount: '',
    billedOn: '',
    paidOn: '',
  });

  useEffect(() => {
    getBilling();
    getAllAppointments();
  }, []);

  const handleNewChange = (field, value) =>
    setNewBill((prev) => ({ ...prev, [field]: value }));
  const handleEditChange = (field, value) =>
    setEditingData((prev) => ({ ...prev, [field]: value }));

  const submitNew = async (e) => {
    e.preventDefault();
    await addBilling({
      appointment_id: +newBill.appointmentId,
      amount: parseFloat(newBill.amount),
      billed_on: newBill.billedOn,
      paid_on: newBill.paidOn || null,
    });
    setNewBill({ appointmentId: '', amount: '', billedOn: '', paidOn: '' });
  };

  const startEdit = (b) => {
    setEditingId(b.id);
    setEditingData({
      appointmentId: b.appointment_id.toString(),
      amount: b.amount.toString(),
      billedOn: b.billed_on,
      paidOn: b.paid_on || '',
    });
  };
  const cancelEdit = () => setEditingId(null);
  const saveEdit = async (id) => {
    await updateBilling(id, {
      appointment_id: +editingData.appointmentId,
      amount: parseFloat(editingData.amount),
      billed_on: editingData.billedOn,
      paid_on: editingData.paidOn || null,
    });
    setEditingId(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Billing</h2>
      <div className="overflow-x-auto mb-6">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              {['Appointment', 'User', 'Doctor', 'Amount', 'Billed On', 'Paid On', 'Actions'].map((h) => (
                <th key={h} className="px-3 py-2 border">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {billing.map((b) => (
              <tr key={b.id} className="odd:bg-white even:bg-gray-50">
                {/* Appointment */}
                <td className="px-3 py-2 border">
                  {editingId === b.id ? (
                    <select
                      value={editingData.appointmentId}
                      onChange={(e) => handleEditChange('appointmentId', e.target.value)}
                      className="border rounded px-2 py-1"
                    >
                      <option value="">Select</option>
                      {appointments.map((a) => (
                        <option key={a.id} value={a.id}>
                          #{a.id} ({a.user_name})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span>#{b.appointment_id}</span>
                  )}
                </td>
                {/* User */}
                <td className="px-3 py-2 border">{b.user_name}</td>
                {/* Doctor */}
                <td className="px-3 py-2 border">
                  {b.doctor_first_name} {b.doctor_last_name}
                </td>
                {/* Amount */}
                <td className="px-3 py-2 border">
                  {editingId === b.id ? (
                    <input
                      type="number"
                      step="0.01"
                      value={editingData.amount}
                      onChange={(e) => handleEditChange('amount', e.target.value)}
                      className="border rounded px-2 py-1 w-24"
                    />
                  ) : (
                    <span>{b.amount}</span>
                  )}
                </td>
                {/* Billed On */}
                <td className="px-3 py-2 border">
                  {editingId === b.id ? (
                    <input
                      type="date"
                      value={editingData.billedOn}
                      onChange={(e) => handleEditChange('billedOn', e.target.value)}
                      className="border rounded px-2 py-1"
                    />
                  ) : (
                    <span>{b.billed_on}</span>
                  )}
                </td>
                {/* Paid On */}
                <td className="px-3 py-2 border">
                  {editingId === b.id ? (
                    <input
                      type="date"
                      value={editingData.paidOn}
                      onChange={(e) => handleEditChange('paidOn', e.target.value)}
                      className="border rounded px-2 py-1"
                    />
                  ) : (
                    <span>{b.paid_on || '—'}</span>
                  )}
                </td>
                {/* Actions */}
                <td className="px-3 py-2 border space-x-2">
                  {editingId === b.id ? (
                    <>
                      <button
                        className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded"
                        onClick={() => saveEdit(b.id)}
                      >
                        Save
                      </button>
                      <button
                        className="bg-gray-400 hover:bg-gray-500 text-white px-2 py-1 rounded"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                        onClick={() => startEdit(b)}
                      >
                        Edit
                      </button>
                      <button
                        className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                        onClick={() => deleteBilling(b.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {billing.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center py-4">
                  No billing records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add New Billing */}
      <div className="bg-white shadow rounded p-4">
        <h3 className="text-lg font-semibold mb-2">Add Billing Record</h3>
        <form onSubmit={submitNew} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
          <select
            value={newBill.appointmentId}
            onChange={(e) => handleNewChange('appointmentId', e.target.value)}
            className="border rounded px-2 py-1"
            required
          >
            <option value="">Appointment</option>
            {appointments.map((a) => (
              <option key={a.id} value={a.id}>
                #{a.id} ({a.user_name})
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Amount"
            value={newBill.amount}
            onChange={(e) => handleNewChange('amount', e.target.value)}
            className="border rounded px-2 py-1"
            required
          />
          <input
            type="date"
            value={newBill.billedOn}
            onChange={(e) => handleNewChange('billedOn', e.target.value)}
            className="border rounded px-2 py-1"
            required
          />
          <input
            type="date"
            value={newBill.paidOn}
            onChange={(e) => handleNewChange('paidOn', e.target.value)}
            className="border rounded px-2 py-1"
          />
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
          >
            Add Billing
          </button>
        </form>
      </div>
    </div>
  );
}
