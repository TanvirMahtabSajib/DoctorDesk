import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext.jsx';

/*
 * Displays all doctors with their details, including availability,
 * fees, specializations, and chambers. Allows admin to edit or delete a doctor inline.
 */
export default function DoctorsList() {
  const {
    doctors,
    getAllDoctors,
    deleteDoctor,
    updateDoctor,
  } = useAdmin();

  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    availability: false,
    fees: '',
    speciality_name: '',
    degree: '',
    institution: '',
    chambers: [],    // array of chamber IDs
    rooms: [],       // parallel array of room numbers
    timeslots: [],   // array of { chamberId, dayOfWeek, startTime, endTime, capacity }
    image_url: '',
    password: '',
  });

  useEffect(() => {
    getAllDoctors();
  }, []);

  // When starting to edit, prefill the formData from the selected doctor
  const startEdit = (doc) => {
    setEditingId(doc.id);
    setFormData({
      first_name: doc.first_name,
      last_name: doc.last_name,
      email: doc.email,
      phone: doc.phone,
      availability: doc.availability,
      fees: doc.fees.toString(),
      speciality_name: doc.specializations[0]?.specialtyName || '',
      degree: doc.specializations[0]?.degree || '',
      institution: doc.specializations[0]?.institution || '',
      chambers: doc.chambers.map(ch => ch.chamberId),
      rooms: doc.chambers.map(ch => ch.roomNo),
      timeslots: doc.timeslots.map(ts => ({
        chamberId: ts.chamberId,
        dayOfWeek: ts.dayOfWeek,
        startTime: ts.startTime.slice(0,5),
        endTime: ts.endTime.slice(0,5),
        capacity: ts.capacity.toString(),
      })),
      image_url: doc.image_url,
      password: '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleChange = (field, value) => {
    setFormData(fd => ({ ...fd, [field]: value }));
  };

  const handleArrayChange = (key, idx, value) => {
    setFormData(fd => {
      const arr = [...fd[key]];
      arr[idx] = value;
      return { ...fd, [key]: arr };
    });
  };

  const saveEdit = async (id) => {
    // build a FormData for file upload support if needed; here we'll send JSON
    const payload = {
      ...formData,
      fees: parseInt(formData.fees, 10),
      availability: Boolean(formData.availability),
      chambers: JSON.stringify(formData.chambers),
      rooms: JSON.stringify(formData.rooms),
      timeslots: JSON.stringify(formData.timeslots),
      name: `${formData.first_name} ${formData.last_name}`,
      // if password left blank, backend will ignore
    };

    const res = await updateDoctor(id, payload);
    if (res.success) {
      setEditingId(null);
    }
    // errors are toasted by context
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Doctors List</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-3 py-2 border">Profile</th>
              <th className="px-3 py-2 border">Name</th>
              <th className="px-3 py-2 border">Email</th>
              <th className="px-3 py-2 border">Phone</th>
              <th className="px-3 py-2 border">Availability</th>
              <th className="px-3 py-2 border">Fees</th>
              <th className="px-3 py-2 border">Specialty</th>
              <th className="px-3 py-2 border">Chambers</th>
              <th className="px-3 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map(doc => (
              <tr key={doc.id} className="odd:bg-white even:bg-gray-50">
                <td className="px-3 py-2 border text-center">
                  {editingId === doc.id
                    ? <input
                        type="text"
                        value={formData.image_url}
                        placeholder="Image URL"
                        onChange={e => handleChange('image_url', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    : <img
                        src={doc.image_url}
                        alt={`${doc.first_name} ${doc.last_name}`}
                        className="w-12 h-12 object-cover rounded-full mx-auto"
                      />
                  }
                </td>
                <td className="px-3 py-2 border">
                  {editingId === doc.id
                    ? <>
                        <input
                          type="text"
                          value={formData.first_name}
                          onChange={e => handleChange('first_name', e.target.value)}
                          placeholder="First"
                          className="border rounded px-2 py-1 w-20 mr-1"
                        />
                        <input
                          type="text"
                          value={formData.last_name}
                          onChange={e => handleChange('last_name', e.target.value)}
                          placeholder="Last"
                          className="border rounded px-2 py-1 w-20"
                        />
                      </>
                    : `${doc.first_name} ${doc.last_name}`
                  }
                </td>
                <td className="px-3 py-2 border">
                  {editingId === doc.id
                    ? <input
                        type="email"
                        value={formData.email}
                        onChange={e => handleChange('email', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    : doc.email
                  }
                </td>
                <td className="px-3 py-2 border">
                  {editingId === doc.id
                    ? <input
                        type="text"
                        value={formData.phone}
                        onChange={e => handleChange('phone', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    : doc.phone
                  }
                </td>
                <td className="px-3 py-2 border">
                  {editingId === doc.id
                    ? <select
                        value={formData.availability ? '1' : '0'}
                        onChange={e => handleChange('availability', e.target.value === '1')}
                        className="border rounded px-2 py-1"
                      >
                        <option value="1">Available</option>
                        <option value="0">Unavailable</option>
                      </select>
                    : doc.availability
                      ? <span className="text-green-600 font-semibold">Available</span>
                      : <span className="text-red-600 font-semibold">Unavailable</span>
                  }
                </td>
                <td className="px-3 py-2 border">
                  {editingId === doc.id
                    ? <input
                        type="number"
                        value={formData.fees}
                        onChange={e => handleChange('fees', e.target.value)}
                        className="border rounded px-2 py-1 w-20"
                      />
                    : `৳ ${doc.fees}`
                  }
                </td>
                <td className="px-3 py-2 border">
                  {editingId === doc.id
                    ? <>
                        <input
                          type="text"
                          value={formData.speciality_name}
                          onChange={e => handleChange('speciality_name', e.target.value)}
                          placeholder="Specialty"
                          className="border rounded px-2 py-1 w-full mb-1"
                        />
                        <input
                          type="text"
                          value={formData.degree}
                          onChange={e => handleChange('degree', e.target.value)}
                          placeholder="Degree"
                          className="border rounded px-2 py-1 w-1/2 mr-1"
                        />
                        <input
                          type="text"
                          value={formData.institution}
                          onChange={e => handleChange('institution', e.target.value)}
                          placeholder="Institution"
                          className="border rounded px-2 py-1 w-1/2"
                        />
                      </>
                    : doc.specializations[0]
                      ? `${doc.specializations[0].specialtyName} (${doc.specializations[0].degree})`
                      : '—'
                  }
                </td>
                <td className="px-3 py-2 border">
                  {editingId === doc.id
                    ? formData.chambers.map((chId, i) => (
                        <div key={i} className="flex mb-1">
                          <input
                            type="number"
                            value={chId}
                            onChange={e => handleArrayChange('chambers', i, e.target.value)}
                            placeholder="Chamber ID"
                            className="border rounded px-2 py-1 w-16 mr-1"
                          />
                          <input
                            type="text"
                            value={formData.rooms[i]}
                            onChange={e => handleArrayChange('rooms', i, e.target.value)}
                            placeholder="Room#"
                            className="border rounded px-2 py-1 w-20"
                          />
                        </div>
                      ))
                    : doc.chambers.length > 0
                      ? doc.chambers.map((ch, i) => (
                          <div key={i}>
                            {ch.chamberName} (Rm {ch.roomNo})
                          </div>
                        ))
                      : '—'
                  }
                </td>
                <td className="px-3 py-2 border space-x-2">
                  {editingId === doc.id
                    ? (
                      <>
                        <button
                          onClick={() => saveEdit(doc.id)}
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
                          onClick={() => startEdit(doc)}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteDoctor(doc.id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                        >
                          Delete
                        </button>
                      </>
                    )
                  }
                </td>
              </tr>
            ))}

            {doctors.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center py-4">
                  No doctors found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
