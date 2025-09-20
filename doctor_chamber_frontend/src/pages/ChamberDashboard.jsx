import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/Context.jsx';

const ChamberDashboard = () => {
  const { 
    chamber, 
    fetchChamberStats, 
    stats, 
    removeDoctorFromChamber, 
    addDoctorToChamber,
    updateChamberDoctor,
    getAllDoctorsGlobal
  } = useContext(AppContext);
  
  const [allDoctors, setAllDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [editDoctorId, setEditDoctorId] = useState('');
  const [editDoctorData, setEditDoctorData] = useState({ availability: '', fees: '', room_no: '' });
  
  useEffect(() => {
    if (chamber) {
      fetchChamberStats(chamber.id).catch(() => {});
      loadAllDoctors();
    }
  }, [chamber]);

  const loadAllDoctors = async () => {
    try {
      const response = await getAllDoctorsGlobal();
      const allData = response.doctors || [];
      const assignedIds = new Set(chamber.doctors.map(d => d.id));
      setAllDoctors(allData.filter(d => !assignedIds.has(d.id)));
    } catch {
      setAllDoctors([]);
    }
  };

  const handleAddDoctor = async () => {
    if (!selectedDoctorId || !roomNumber.trim()) {
      alert('Please select a doctor and enter a room number.');
      return;
    }
    try {
      const { doctor } = await addDoctorToChamber(selectedDoctorId, chamber.id, roomNumber.trim());
      if (doctor) {
        // immediately reflect in local chamber doctors list
        chamber.doctors.push(doctor);
      }
      setSelectedDoctorId('');
      setRoomNumber('');
      fetchChamberStats(chamber.id);
      loadAllDoctors();
    } catch (err) {
      console.error('Error adding:', err);
    }
  };

  // in your React component
const handleUpdateDoctor = async () => {
  if (!editDoctorId) return;

  try {
    const { doctor } = await updateChamberDoctor(
      editDoctorId,
      chamber.id,
      editDoctorData
    );

    if (doctor) {
      // replace the old entry in chamber.doctors
      chamber.doctors = chamber.doctors.map(d =>
        d.id === doctor.id ? doctor : d
      );
    }

    // reset form and re‑fetch stats / free slots
    setEditDoctorId('');
    setEditDoctorData({ availability: '', fees: '', room_no: '' });
    fetchChamberStats(chamber.id);
    loadAllDoctors();
  } catch (err) {
    console.error('Error updating:', err);
  }
};


const handleRemoveDoctor = async (id) => {
  if (!window.confirm('Are you sure you want to remove this doctor?'))
    return;

  try {
    const { success } = await removeDoctorFromChamber(id, chamber.id);

    if (success) {
      // remove that doctor object from chamber.doctors
      chamber.doctors = chamber.doctors.filter(doc => doc.id !== id);
    }

    // optionally still refresh stats / allDoctors list:
    fetchChamberStats(chamber.id);
    loadAllDoctors();
  } catch (err) {
    console.error('Error removing:', err);
  }
};

  if (!chamber) return <div className="p-4">No chamber session found.</div>;

  const displayed = chamber.doctors;

  return (
    <div className="p-4">
      <h2 className="text-2xl font-semibold mb-4">{chamber.name} Chamber Dashboard</h2>
      {stats && (
        <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 border rounded bg-gray-50">
            <h4 className="font-semibold">Doctors</h4><p>{stats.doctorCount}</p>
          </div>
          <div className="p-4 border rounded bg-gray-50">
            <h4 className="font-semibold">Patients</h4><p>{stats.patientCount}</p>
          </div>
          <div className="p-4 border rounded bg-gray-50">
            <h4 className="font-semibold">Upcoming Appointments</h4><p>{stats.upcomingCount}</p>
          </div>
          <div className="p-4 border rounded bg-gray-50">
            <h4 className="font-semibold">Total Appointments</h4><p>{stats.totalCount}</p>
          </div>
        </div>
      )}
      <div className="mb-6 p-4 border rounded bg-gray-50">
        <h3 className="text-lg font-semibold mb-3">Add Doctor to Chamber</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={selectedDoctorId}
            onChange={e => setSelectedDoctorId(e.target.value)}
            className="border rounded p-2"
          >
            <option value="">Select Doctor</option>
            {allDoctors.map(d => (
              <option key={d.id} value={d.id}>
                Dr. {d.first_name} {d.last_name} - {d.specializations[0]?.specialtyName || 'No specialty'}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={roomNumber}
            onChange={e => setRoomNumber(e.target.value)}
            placeholder="Room Number"
            className="border rounded p-2"
          />
          <button
            onClick={handleAddDoctor}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
          >Add Doctor</button>
        </div>
      </div>
      <h3 className="text-xl font-semibold mb-2">Chamber Doctors</h3>
      {displayed.length === 0 && <p>No doctors assigned.</p>}
      {displayed.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-3 py-2 border">ID</th>
                <th className="px-3 py-2 border">Name</th>
                <th className="px-3 py-2 border">Phone</th>
                <th className="px-3 py-2 border">Room No</th>
                <th className="px-3 py-2 border">Availability</th>
                <th className="px-3 py-2 border">Fees</th>
                <th className="px-3 py-2 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map(doc => (
                <tr key={doc.id} className="odd:bg-white even:bg-gray-50">
                  <td className="px-3 py-2 border">{doc.id}</td>
                  <td className="px-3 py-2 border">Dr. {doc.first_name} {doc.last_name}</td>
                  <td className="px-3 py-2 border">{doc.phone}</td>
                  <td className="px-3 py-2 border">{doc.room_no || 'N/A'}</td>
                  <td className="px-3 py-2 border">
                    <span className={`px-2 py-1 rounded text-sm ${doc.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {doc.availability ? 'Available' : 'Not Available'}
                    </span>
                  </td>
                  <td className="px-3 py-2 border">${doc.fees}</td>
                  <td className="px-3 py-2 border space-x-2">
                    <button
                      onClick={() => {
                        setEditDoctorId(doc.id);
                        setEditDoctorData({
                          availability: doc.availability ? 'true' : 'false',
                          fees: doc.fees.toString(),
                          room_no: doc.room_no || ''
                        });
                      }}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-sm"
                    >Edit</button>
                    <button
                      onClick={() => handleRemoveDoctor(doc.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-sm"
                    >Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editDoctorId && (
        <div className="mt-6 p-4 border rounded bg-yellow-50">
          <h4 className="font-semibold mb-3">Update Doctor Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <select
              value={editDoctorData.availability}
              onChange={e => setEditDoctorData(prev => ({ ...prev, availability: e.target.value }))}
              className="border rounded p-2"
            >
              <option value="">Select Availability</option>
              <option value="true">Available</option>
              <option value="false">Not Available</option>
            </select>
            <input
              type="number"
              value={editDoctorData.fees}
              onChange={e => setEditDoctorData(prev => ({ ...prev, fees: e.target.value }))}
              placeholder="Fees"
              className="border rounded p-2"
            />
            <input
              type="text"
              value={editDoctorData.room_no}
              onChange={e => setEditDoctorData(prev => ({ ...prev, room_no: e.target.value }))}
              placeholder="Room Number"
              className="border rounded p-2"
            />
            <div className="flex gap-2">
              <button onClick={handleUpdateDoctor} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded">Update</button>
              <button onClick={() => { setEditDoctorId(''); setEditDoctorData({ availability: '', fees: '', room_no: '' }); }} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChamberDashboard;
