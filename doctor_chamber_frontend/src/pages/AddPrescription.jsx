import React, { useState, useContext, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { AppContext } from '../context/Context.jsx';
import Select from 'react-select';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';

const AddPrescription = () => {
  const { id: appointmentId } = useParams();
  const {
    addPrescription,
    confirmAppointment,
    cancelAppointment,
    fetchDrugs,
    allDrugs,
    doctor,
  } = useContext(AppContext);

  const [prescription, setPrescription] = useState({
    diagnosis: '',
    notes: '',
    duration: '',
    drugs: [{ drugId: null, quantity: '', notes: '' }],
  });
  const [status, setStatus] = useState('pending');
  const [prescriptionAdded, setPrescriptionAdded] = useState(false);

  // Load drugs and appointment status
  useEffect(() => {
    fetchDrugs();
    if (doctor?.appointments) {
      const appt = doctor.appointments.find(a => a.id === Number(appointmentId));
      if (appt && appt.status) {
        setStatus(appt.status.toLowerCase());
      }
    }
  }, [doctor, appointmentId]);

  const drugOptions = allDrugs.map(d => ({ value: d.id, label: d.name }));

  const handleChange = (field, value, idx) => {
    if (field === 'drugs') {
      const updated = [...prescription.drugs];
      updated[idx] = { ...updated[idx], ...value };
      setPrescription(p => ({ ...p, drugs: updated }));
    } else {
      setPrescription(p => ({ ...p, [field]: value }));
    }
  };

  const addDrugRow = () =>
    setPrescription(p => ({
      ...p,
      drugs: [...p.drugs, { drugId: null, quantity: '', notes: '' }],
    }));
  const removeDrugRow = idx =>
    setPrescription(p => ({
      ...p,
      drugs: p.drugs.filter((_, i) => i !== idx),
    }));

  const handleConfirm = async () => {
    try {
      await confirmAppointment(appointmentId);
      toast.success('Appointment confirmed');
      setStatus('confirmed');
    } catch {
      toast.error('Failed to confirm');
    }
  };

  const handleCancel = async () => {
    try {
      await cancelAppointment(appointmentId);
      toast.success('Appointment cancelled');
      setStatus('cancelled');
    } catch {
      toast.error('Failed to cancel');
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await addPrescription({
        appointmentId: Number(appointmentId),
        diagnosis: prescription.diagnosis,
        notes: prescription.notes,
        duration: prescription.duration,
        drugs: prescription.drugs.map(d => ({
          drugId: d.drugId.value,
          quantity: d.quantity,
          notes: d.notes,
        })),
      });
      toast.success('Prescription added');
      setPrescriptionAdded(true);
      setStatus('confirmed');

      // generate PDF
      const doc = new jsPDF();
      doc.text(`Prescription for Appointment #${appointmentId}`, 10, 10);
      doc.text(`Diagnosis: ${prescription.diagnosis}`, 10, 20);
      doc.text(`Notes: ${prescription.notes}`, 10, 30);
      doc.text(`Duration: ${prescription.duration}`, 10, 40);
      prescription.drugs.forEach((d, i) => {
        doc.text(
          `${i + 1}. ${d.drugId.label} - Qty: ${d.quantity}, Notes: ${d.notes}`,
          10,
          50 + i * 10
        );
      });
      doc.save(`prescription_${appointmentId}.pdf`);
    } catch {
      toast.error('Failed to add prescription');
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">
        Appointment #{appointmentId} - Status: {status.charAt(0).toUpperCase() + status.slice(1)}
      </h2>

      {/* Confirm and Cancel Buttons */}
      {status === 'pending' && (
        <button
          onClick={handleConfirm}
          className="bg-blue-500 hover:bg-blue-600 text-white py-1 px-4 rounded mr-2"
        >
          Confirm
        </button>
      )}
      {(status != 'confirmed') && (
        <button
          onClick={handleConfirm}
          className="bg-red-500 hover:bg-red-600 text-white py-1 px-4 rounded"
        >
          Confirm
        </button>
      )}{(status != 'confirmed') && (
        <p>
          Confirm
        </p>
      )}

      {/* Prescription Form: only when Paid */}
      {status === 'paid' && !prescriptionAdded && (
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div>
            <label className="block font-medium mb-1">Diagnosis</label>
            <textarea
              value={prescription.diagnosis}
              onChange={e => handleChange('diagnosis', e.target.value)}
              className="w-full border rounded p-2"
              required
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Overall Notes</label>
            <textarea
              value={prescription.notes}
              onChange={e => handleChange('notes', e.target.value)}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Duration</label>
            <input
              type="text"
              value={prescription.duration}
              onChange={e => handleChange('duration', e.target.value)}
              placeholder="e.g. 7 days"
              className="w-full border rounded p-2"
              required
            />
          </div>
          <div>
            <label className="block font-medium mb-2">Drugs</label>
            {prescription.drugs.map((d, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 mb-2 items-center">
                <Select
                  options={drugOptions}
                  value={d.drugId}
                  onChange={val => handleChange('drugs', { drugId: val }, idx)}
                  className="col-span-4"
                  placeholder="Select Drug"
                  required
                />
                <input
                  type="number"
                  value={d.quantity}
                  onChange={e => handleChange('drugs', { quantity: e.target.value }, idx)}
                  placeholder="Quantity"
                  className="border rounded p-2 col-span-3"
                  required
                />
                <input
                  type="text"
                  value={d.notes}
                  onChange={e => handleChange('drugs', { notes: e.target.value }, idx)}
                  placeholder="Usage notes"
                  className="border rounded p-2 col-span-3"
                />
                <button
                  type="button"
                  onClick={() => removeDrugRow(idx)}
                  className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded col-span-2"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addDrugRow}
              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
            >
              Add Drug
            </button>
          </div>
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded"
          >
            Submit Prescription
          </button>
        </form>
      )}
    </div>
  );
};

export default AddPrescription;
