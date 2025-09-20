import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext.jsx';

/*
 * List and manage all chambers. Admins can add new chambers with a
 * name and address, edit existing chambers inline, and remove
 * chambers that are not associated with any doctor or timeslot.
 */
export default function ChambersList() {
  const { chambers, getChambers, addChamber, updateChamber, deleteChamber } = useAdmin();
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [password, setPassword] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [editingMail, setEditingMail] = useState('');
  const [editingAddress, setEditingAddress] = useState('');
  const [email,setEmail] = useState('');

  useEffect(() => {
    getChambers();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newAddress.trim() || !email.trim()) return;
    if (!password) {
          toast.error('Please enter a password.');
          return;
        }
    await addChamber({ name: newName.trim(), address: newAddress.trim(),password: password,email: email.trim() });
    setNewName('');
    setNewAddress('');
    setPassword('');
    setEmail('');
    
  };

  const startEdit = (ch) => {
    setEditingId(ch.id);
    setEditingName(ch.name);
    setEditingMail(ch.email);

    setEditingAddress(ch.address);

  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setEditingMail('');

    setEditingAddress('');
  };

  const saveEdit = async (id) => {
    if (!editingName.trim() || !editingAddress.trim() || !editingMail.trim()) return;
    await updateChamber(id, { name: editingName.trim(),email:editingMail.trim(), address: editingAddress.trim() });
    cancelEdit();
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Chambers</h2>
      <form onSubmit={handleAdd} className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Chamber name"
          className="border rounded px-3 py-2"
          required
        />
        <input
          type="text"
          value={newAddress}
          onChange={(e) => setNewAddress(e.target.value)}
          placeholder="Chamber address"
          className="border rounded px-3 py-2"
          required
        />
          <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
             placeholder="Chamber Email"
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Chamber Password"
              className="border rounded px-3 py-2"
              required
            />
           
        
        <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">
          Add
        </button>
      </form>
      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-3 py-2 border">Name</th>
              <th className="px-3 py-2 border">Email</th>
              <th className="px-3 py-2 border">Address</th>
              <th className="px-3 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {chambers.map((ch) => (
              <tr key={ch.id} className="odd:bg-white even:bg-gray-50">
                <td className="px-3 py-2 border">
                  {editingId === ch.id ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="border rounded px-2 py-1 w-full"
                    />
                  ) : (
                    <span>{ch.name}</span>
                  )}
                </td>
                <td className="px-3 py-2 border">
                  {editingId === ch.id ? (
                    <input
                      type="text"
                      value={editingMail}
                      onChange={(e) => setEditingMail(e.target.value)}
                      className="border rounded px-2 py-1 w-full"
                    />
                  ) : (
                    <span>{ch.email}</span>
                  )}
                </td>
                <td className="px-3 py-2 border">
                  {editingId === ch.id ? (
                    <input
                      type="text"
                      value={editingAddress}
                      onChange={(e) => setEditingAddress(e.target.value)}
                      className="border rounded px-2 py-1 w-full"
                    />
                  ) : (
                    <span>{ch.address}</span>
                  )}
                </td>
                <td className="px-3 py-2 border space-x-2 whitespace-nowrap">
                  {editingId === ch.id ? (
                    <>
                      <button
                        onClick={() => saveEdit(ch.id)}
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
                        onClick={() => startEdit(ch)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteChamber(ch.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {chambers.length === 0 && (
              <tr>
                <td colSpan="3" className="text-center py-4">
                  No chambers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
