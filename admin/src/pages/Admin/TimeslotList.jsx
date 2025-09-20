import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext.jsx';

export default function TimeslotList() {
  const {
    timeslots,
    getTimeslots,
    addTimeslot,
    updateTimeslot,
    deleteTimeslot,
    doctors,
    getAllDoctors,
    chambers,
    getChambers,
  } = useAdmin();

  const [newSlot, setNewSlot] = useState({
    doctorId: '',
    chamberId: '',
    dayOfWeek: 'Monday',
    startTime: '',
    endTime: '',
    capacity: 1,
    isAvailable: true,
  });

  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState({
    doctorId: '',
    chamberId: '',
    dayOfWeek: 'Monday',
    startTime: '',
    endTime: '',
    capacity: 1,
    isAvailable: true,
  });

  useEffect(() => {
    getTimeslots();
    getAllDoctors();
    getChambers();
  }, []);

  const toHHMM = s => s?.slice(0,5);
  const handleNewChange = (f,v) => setNewSlot(s => ({ ...s, [f]: v }));
  const handleEditChange = (f,v) => setEditingData(d => ({ ...d, [f]: v }));

  const submitNew = async e => {
    e.preventDefault();
    const p = {
      doctor_id: +newSlot.doctorId,
      chamber_id: +newSlot.chamberId,
      day_of_week: newSlot.dayOfWeek,
      start_time: toHHMM(newSlot.startTime),
      end_time: toHHMM(newSlot.endTime),
      capacity: +newSlot.capacity,
      is_available: newSlot.isAvailable,
    };
    await addTimeslot(p);
    setNewSlot({
      doctorId:'', chamberId:'', dayOfWeek:'Monday',
      startTime:'', endTime:'', capacity:1, isAvailable:true,
    });
  };

  const startEdit = slot => {
    setEditingId(slot.id);
    setEditingData({
      doctorId: slot.doctor_id.toString(),
      chamberId: slot.chamber_id.toString(),
      dayOfWeek: slot.day_of_week,
      startTime: slot.start_time,
      endTime: slot.end_time,
      capacity: slot.capacity,
      isAvailable: slot.is_available,
    });
  };
  const cancelEdit = () => setEditingId(null);
  const saveEdit = async id => {
    const p = {
      doctor_id: +editingData.doctorId,
      chamber_id: +editingData.chamberId,
      day_of_week: editingData.dayOfWeek,
      start_time: toHHMM(editingData.startTime),
      end_time: toHHMM(editingData.endTime),
      capacity: +editingData.capacity,
      is_available: editingData.isAvailable,
    };
    await updateTimeslot(id, p);
    setEditingId(null);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Timeslots</h2>
      <div className="overflow-x-auto mb-6">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              {['Doctor','Chamber','Day','Start','End','Cap','Avail','Actions']
                .map(h => <th key={h} className="px-3 py-2 border">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {timeslots.map(slot => (
              <tr key={slot.id} className="odd:bg-white even:bg-gray-50">
                {/* Doctor */}
                <td className="px-3 py-2 border">
                  {editingId===slot.id
                    ? <select
                        value={editingData.doctorId}
                        onChange={e=>handleEditChange('doctorId',e.target.value)}
                        className="border rounded px-2 py-1"
                      >
                        <option value="">Select</option>
                        {doctors.map(d=>(
                          <option key={d.id} value={d.id}>
                            {d.first_name} {d.last_name}
                          </option>
                        ))}
                      </select>
                    : <span>{slot.doctor_first_name} {slot.doctor_last_name}</span>}
                </td>
                {/* Chamber */}
                <td className="px-3 py-2 border">
                  {editingId===slot.id
                    ? <select
                        value={editingData.chamberId}
                        onChange={e=>handleEditChange('chamberId',e.target.value)}
                        className="border rounded px-2 py-1"
                      >
                        <option value="">Select</option>
                        {chambers.map(c=>(
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    : <span>{slot.chamber_name}</span>}
                </td>
                {/* Day */}
                <td className="px-3 py-2 border">
                  {editingId===slot.id
                    ? <select
                        value={editingData.dayOfWeek}
                        onChange={e=>handleEditChange('dayOfWeek',e.target.value)}
                        className="border rounded px-2 py-1"
                      >
                        {['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
                          .map(d=>(
                            <option key={d} value={d}>{d}</option>
                          ))}
                      </select>
                    : <span>{slot.day_of_week}</span>}
                </td>
                {/* Start */}
                <td className="px-3 py-2 border">
                  {editingId===slot.id
                    ? <input
                        type="time"
                        value={editingData.startTime}
                        onChange={e=>handleEditChange('startTime',e.target.value)}
                        className="border rounded px-2 py-1"
                      />
                    : <span>{slot.start_time}</span>}
                </td>
                {/* End */}
                <td className="px-3 py-2 border">
                  {editingId===slot.id
                    ? <input
                        type="time"
                        value={editingData.endTime}
                        onChange={e=>handleEditChange('endTime',e.target.value)}
                        className="border rounded px-2 py-1"
                      />
                    : <span>{slot.end_time}</span>}
                </td>
                {/* Capacity */}
                <td className="px-3 py-2 border">
                  {editingId===slot.id
                    ? <input
                        type="number"
                        min="1"
                        value={editingData.capacity}
                        onChange={e=>handleEditChange('capacity',e.target.value)}
                        className="border rounded px-2 py-1 w-16"
                      />
                    : <span>{slot.capacity}</span>}
                </td>
                {/* Available */}
                <td className="px-3 py-2 border text-center">
                  {editingId===slot.id
                    ? <input
                        type="checkbox"
                        checked={editingData.isAvailable}
                        onChange={e=>handleEditChange('isAvailable',e.target.checked)}
                      />
                    : <span>{slot.is_available ? 'Yes' : 'No'}</span>}
                </td>
                {/* Actions */}
                <td className="px-3 py-2 border space-x-2 whitespace-nowrap">
                  {editingId===slot.id
                    ? <>
                        <button
                          className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded"
                          onClick={()=>saveEdit(slot.id)}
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
                    : <>
                        <button
                          className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                          onClick={()=>startEdit(slot)}
                        >
                          Edit
                        </button>
                        <button
                          className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                          onClick={()=>deleteTimeslot(slot.id)}
                        >
                          Delete
                        </button>
                      </>}
                </td>
              </tr>
            ))}
            {timeslots.length===0 && (
              <tr>
                <td colSpan="8" className="text-center py-4">No timeslots found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add New Timeslot */}
      <div className="bg-white shadow rounded p-4">
        <h3 className="text-lg font-semibold mb-2">Add New Timeslot</h3>
        <form
          onSubmit={submitNew}
          className="grid grid-cols-1 md:grid-cols-7 gap-2 items-end"
        >
          <select
            value={newSlot.doctorId}
            onChange={e=>handleNewChange('doctorId',e.target.value)}
            className="border rounded px-2 py-1"
            required
          >
            <option value="">Doctor</option>
            {doctors.map(d=>(
              <option key={d.id} value={d.id}>{d.first_name} {d.last_name}</option>
            ))}
          </select>
          <select
            value={newSlot.chamberId}
            onChange={e=>handleNewChange('chamberId',e.target.value)}
            className="border rounded px-2 py-1"
            required
          >
            <option value="">Chamber</option>
            {chambers.map(c=>(
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={newSlot.dayOfWeek}
            onChange={e=>handleNewChange('dayOfWeek',e.target.value)}
            className="border rounded px-2 py-1"
            required
          >
            {['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
              .map(d=>(
                <option key={d} value={d}>{d}</option>
              ))}
          </select>
          <input
            type="time"
            value={newSlot.startTime}
            onChange={e=>handleNewChange('startTime',e.target.value)}
            className="border rounded px-2 py-1"
            required
          />
          <input
            type="time"
            value={newSlot.endTime}
            onChange={e=>handleNewChange('endTime',e.target.value)}
            className="border rounded px-2 py-1"
            required
          />
          <input
            type="number"
            min="1"
            value={newSlot.capacity}
            onChange={e=>handleNewChange('capacity',e.target.value)}
            className="border rounded px-2 py-1"
            required
          />
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              checked={newSlot.isAvailable}
              onChange={e=>handleNewChange('isAvailable',e.target.checked)}
              className="mr-1"
            />
            Available
          </label>
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded md:col-span-2 md:col-start-7"
          >
            Add Timeslot
          </button>
        </form>
      </div>
    </div>
  );
}
