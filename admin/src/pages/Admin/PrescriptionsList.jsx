import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext.jsx';

export default function PrescriptionsList() {
  const {
    prescriptions,
    getPrescriptions,
    addPrescription,
    updatePrescription,
    deletePrescription,
    medicalRecords,
    getMedicalRecords,
    drugs,
    getDrugs,
  } = useAdmin();

  const emptyDrug = { drugId: '', quantity: '', notes: '' };
  const [newRec, setNewRec] = useState({
    medicalRecId: '',
    duration: '',
    drugs: [{ ...emptyDrug }],
  });
  const [editingId, setEditingId] = useState(null);
  const [editRec, setEditRec] = useState({
    medicalRecId: '',
    duration: '',
    drugs: [{ ...emptyDrug }],
  });

  useEffect(() => {
    getPrescriptions();
    getMedicalRecords();
    getDrugs();
  }, []);

  const handleChange = (setter, field, value) => {
    setter((prev) => ({ ...prev, [field]: value }));
  };
  const handleDrugChange = (setter, arrField, index, field, value) => {
    setter((prev) => {
      const newDrugs = [...prev[arrField]];
      newDrugs[index] = { ...newDrugs[index], [field]: value };
      return { ...prev, [arrField]: newDrugs };
    });
  };
  const addDrugRow = (setter) => {
    setter((prev) => ({ ...prev, drugs: [...prev.drugs, { ...emptyDrug }] }));
  };
  const removeDrugRow = (setter, arrField, idx) => {
    setter((prev) => ({
      ...prev,
      [arrField]: prev[arrField].filter((_, i) => i !== idx),
    }));
  };

  const submitNew = async (e) => {
    e.preventDefault();
    await addPrescription({
      medical_rec_id: +newRec.medicalRecId,
      duration: newRec.duration,
      drugs: newRec.drugs.map((d) => ({
        drugId: +d.drugId,
        quantity: d.quantity,
        notes: d.notes,
      })),
    });
    setNewRec({ medicalRecId: '', duration: '', drugs: [{ ...emptyDrug }] });
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setEditRec({
      medicalRecId: p.medical_rec_id.toString(),
      duration: p.duration || '',
      drugs: p.drugs.map((d) => ({
        drugId: d.drugId.toString(),
        quantity: d.quantity,
        notes: d.notes || '',
      })),
    });
  };
  const cancelEdit = () => setEditingId(null);
  const saveEdit = async (id) => {
    await updatePrescription(id, {
      medical_rec_id: +editRec.medicalRecId,
      duration: editRec.duration,
      drugs: editRec.drugs.map((d) => ({
        drugId: +d.drugId,
        quantity: d.quantity,
        notes: d.notes,
      })),
    });
    setEditingId(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Prescriptions</h2>

      {/* Prescriptions Table */}
      <div className="overflow-x-auto mb-6">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              {['MedRec', 'Patient', 'Doctor', 'Visit', 'Duration', 'Drugs', 'Actions'].map((h) => (
                <th key={h} className="px-3 py-2 border">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {prescriptions.map((p) => (
              <tr key={p.id} className="odd:bg-white even:bg-gray-50">
                {/* Medical Record ID */}
                <td className="px-3 py-2 border">
                  {editingId === p.id ? (
                    <select
                      value={editRec.medicalRecId}
                      onChange={(e) => handleChange(setEditRec, 'medicalRecId', e.target.value)}
                      className="border rounded px-2 py-1"
                    >
                      <option value="">Select</option>
                      {medicalRecords.map((m) => (
                        <option key={m.id} value={m.id}>
                          #{m.id} ({m.visit_date})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span>#{p.medical_rec_id}</span>
                  )}
                </td>
                {/* Patient Name */}
                <td className="px-3 py-2 border">{p.user_name}</td>
                {/* Doctor Name */}
                <td className="px-3 py-2 border">
                  {p.doctor_first_name} {p.doctor_last_name}
                </td>
                {/* Visit Date */}
                <td className="px-3 py-2 border">{p.visit_date}</td>
                {/* Duration */}
                <td className="px-3 py-2 border">
                  {editingId === p.id ? (
                    <input
                      type="text"
                      value={editRec.duration}
                      onChange={(e) => handleChange(setEditRec, 'duration', e.target.value)}
                      className="border rounded px-2 py-1 w-24"
                    />
                  ) : (
                    <span>{p.duration || '—'}</span>
                  )}
                </td>
                {/* Drugs List */}
                <td className="px-3 py-2 border">
                  <ul className="list-disc list-inside space-y-1">
                    {p.drugs.map((d, i) => (
                      <li key={i}>
                        {d.drugName} × {d.quantity} {d.notes && `( ${d.notes} )`}
                      </li>
                    ))}
                  </ul>
                </td>
                {/* Actions */}
                <td className="px-3 py-2 border space-x-2">
                  {editingId === p.id ? (
                    <>
                      <button
                        className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded"
                        onClick={() => saveEdit(p.id)}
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
                        onClick={() => startEdit(p)}
                      >
                        Edit
                      </button>
                      <button
                        className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                        onClick={() => deletePrescription(p.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {prescriptions.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center py-4">
                  No prescriptions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add New Prescription */}
      <div className="bg-white shadow rounded p-4">
        <h3 className="text-lg font-semibold mb-2">Add Prescription</h3>
        <form onSubmit={submitNew} className="space-y-4">
          {/* Medical Record & Duration */}
          <div className="grid md:grid-cols-2 gap-2">
            <select
              value={newRec.medicalRecId}
              onChange={(e) => handleChange(setNewRec, 'medicalRecId', e.target.value)}
              className="border rounded px-2 py-1"
              required
            >
              <option value="">Medical Record</option>
              {medicalRecords.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.id} ({m.visit_date})
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Duration"
              value={newRec.duration}
              onChange={(e) => handleChange(setNewRec, 'duration', e.target.value)}
              className="border rounded px-2 py-1"
            />
          </div>

          {/* Drugs Array Inputs */}
          <div>
            <h4 className="font-medium mb-1">Drugs</h4>
            {newRec.drugs.map((d, i) => (
              <div key={i} className="grid md:grid-cols-4 gap-2 mb-2 items-end">
                <select
                  value={d.drugId}
                  onChange={(e) => handleDrugChange(setNewRec, 'drugs', i, 'drugId', e.target.value)}
                  className="border rounded px-2 py-1"
                  required
                >
                  <option value="">Select Drug</option>
                  {drugs.map((dd) => (
                    <option key={dd.id} value={dd.id}>
                      {dd.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Quantity"
                  value={d.quantity}
                  onChange={(e) => handleDrugChange(setNewRec, 'drugs', i, 'quantity', e.target.value)}
                  className="border rounded px-2 py-1"
                  required
                />
                <input
                  type="text"
                  placeholder="Notes (optional)"
                  value={d.notes}
                  onChange={(e) => handleDrugChange(setNewRec, 'drugs', i, 'notes', e.target.value)}
                  className="border rounded px-2 py-1"
                />
                <button
                  type="button"
                  onClick={() => removeDrugRow(setNewRec, 'drugs', i)}
                  className="text-red-600"
                  disabled={newRec.drugs.length === 1}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addDrugRow(setNewRec)}
              className="text-blue-600"
            >
              + Add Another Drug
            </button>
          </div>

          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
          >
            Add Prescription
          </button>
        </form>
      </div>
    </div>
  );
}
