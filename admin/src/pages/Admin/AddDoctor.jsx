import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext.jsx';
import { toast } from 'react-toastify';

export default function AddDoctor() {
  const { addDoctor, specialties, chambers } = useAdmin();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [specialityName, setSpecialityName] = useState('');
  const [degree, setDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [availability, setAvailability] = useState(true);
  const [fees, setFees] = useState(500);
  const [imageFile, setImageFile] = useState(null);
  const [chamberRooms, setChamberRooms] = useState([{ chamberId: '', roomNo: '' }]);
  const [timeslots, setTimeslots] = useState([
    { chamberId: '', dayOfWeek: 'Monday', startTime: '09:00', endTime: '11:00', capacity: 10 },
  ]);

  const handleAddChamberRoom = () => {
    setChamberRooms([...chamberRooms, { chamberId: '', roomNo: '' }]);
  };

  const handleRemoveChamberRoom = (index) => {
    setChamberRooms(chamberRooms.filter((_, i) => i !== index));
  };

  const handleChamberRoomChange = (index, field, value) => {
    const newArr = [...chamberRooms];
    newArr[index][field] = value;
    setChamberRooms(newArr);
  };

  const handleAddTimeslot = () => {
    setTimeslots([
      ...timeslots,
      { chamberId: '', dayOfWeek: 'Monday', startTime: '09:00', endTime: '11:00', capacity: 10 },
    ]);
  };

  const handleRemoveTimeslot = (index) => {
    setTimeslots(timeslots.filter((_, i) => i !== index));
  };

  const handleTimeslotChange = (index, field, value) => {
    const newArr = [...timeslots];
    newArr[index][field] = value;
    setTimeslots(newArr);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      toast.error('Please select an image.');
      return;
    }
    if (!password) {
      toast.error('Please enter a password.');
      return;
    }

    const formData = new FormData();
    formData.append('first_name', firstName);
    formData.append('last_name', lastName);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('phone', phone);
    formData.append('speciality_name', specialityName);
    formData.append('degree', degree);
    formData.append('institution', institution);
    formData.append('availability', availability);
    formData.append('fees', fees);
    formData.append('file', imageFile);

    const chambersArr = chamberRooms.map((cr) => parseInt(cr.chamberId, 10));
    const roomsArr = chamberRooms.map((cr) => cr.roomNo);
    formData.append('chambers', JSON.stringify(chambersArr));
    formData.append('rooms', JSON.stringify(roomsArr));

    const timeslotPayload = timeslots.map((ts) => ({
      chamberId: parseInt(ts.chamberId, 10),
      dayOfWeek: ts.dayOfWeek,
      startTime: ts.startTime,
      endTime: ts.endTime,
      capacity: parseInt(ts.capacity, 10),
    }));
    formData.append('timeslots', JSON.stringify(timeslotPayload));

    const res = await addDoctor(formData);
    if (res.success) {
      // Reset form fields after successful addition
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
      setPhone('');
      setSpecialityName('');
      setDegree('');
      setInstitution('');
      setImageFile(null);
      setAvailability(true);
      setFees(500);
      setChamberRooms([{ chamberId: '', roomNo: '' }]);
      setTimeslots([{ chamberId: '', dayOfWeek: 'Monday', startTime: '09:00', endTime: '11:00', capacity: 10 }]);
      toast.success('Doctor added successfully.');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Add Doctor</h2>
      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        {/* Name & Password */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">First Name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
        </div>

        {/* Contact */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
        </div>

        {/* Specialty, Degree, Institution */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Specialty</label>
            <select
              value={specialityName}
              onChange={(e) => setSpecialityName(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="">Select</option>
              {specialties.map((spec) => (
                <option key={spec.id} value={spec.name}>
                  {spec.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Degree</label>
            <input
              type="text"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Institution</label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
        </div>

        {/* Fees & Availability */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Fees (BDT)</label>
            <input
              type="number"
              value={fees}
              onChange={(e) => setFees(parseInt(e.target.value, 10) || 0)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Available</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value === 'true')}
              className="w-full border rounded px-3 py-2"
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
        </div>

        {/* Profile Image */}
        <div>
          <label className="block text-sm font-medium mb-1">Profile Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
            className="border rounded px-3 py-2"
            required
          />
        </div>

        {/* Chambers & Rooms */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Chambers & Rooms</h3>
          {chamberRooms.map((cr, i) => (
            <div key={i} className="grid grid-cols-4 gap-2 mb-2">
              <select
                value={cr.chamberId}
                onChange={(e) => handleChamberRoomChange(i, 'chamberId', e.target.value)}
                className="border rounded px-2 py-1"
                required
              >
                <option value="">Select Chamber</option>
                {chambers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={cr.roomNo}
                onChange={(e) => handleChamberRoomChange(i, 'roomNo', e.target.value)}
                placeholder="Room No"
                className="border rounded px-2 py-1"
                required
              />
              <button
                type="button"
                onClick={() => handleRemoveChamberRoom(i)}
                className="text-red-600"
                disabled={chamberRooms.length === 1}
              >
                Remove
              </button>
            </div>
          ))}
          <button type="button" onClick={handleAddChamberRoom} className="text-blue-600 mt-1">
            Add Chamber
          </button>
        </div>

        {/* Timeslots */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Timeslots</h3>
          {timeslots.map((ts, i) => (
            <div key={i} className="grid grid-cols-6 gap-2 mb-2 items-center">
              <select
                value={ts.chamberId}
                onChange={(e) => handleTimeslotChange(i, 'chamberId', e.target.value)}
                className="border rounded px-2 py-1"
                required
              >
                <option value="">Chamber</option>
                {chambers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={ts.dayOfWeek}
                onChange={(e) => handleTimeslotChange(i, 'dayOfWeek', e.target.value)}
                className="border rounded px-2 py-1"
                required
              >
                {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
              <input
                type="time"
                value={ts.startTime}
                onChange={(e) => handleTimeslotChange(i, 'startTime', e.target.value)}
                className="border rounded px-2 py-1"
                required
              />
              <input
                type="time"
                value={ts.endTime}
                onChange={(e) => handleTimeslotChange(i, 'endTime', e.target.value)}
                className="border rounded px-2 py-1"
                required
              />
              <input
                type="number"
                min="1"
                value={ts.capacity}
                onChange={(e) => handleTimeslotChange(i, 'capacity', e.target.value)}
                className="border rounded px-2 py-1"
                required
              />
              <button
                type="button"
                onClick={() => handleRemoveTimeslot(i)}
                className="text-red-600"
                disabled={timeslots.length === 1}
              >
                Remove
              </button>
            </div>
          ))}
          <button type="button" onClick={handleAddTimeslot} className="text-blue-600 mt-1">
            Add Timeslot
          </button>
        </div>

        {/* Submit */}
        <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">
          Add Doctor
        </button>
      </form>
    </div>
  );
}
