import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext.jsx';

/*
 * List and manage all specialties.  Admins can add a new specialty
 * via a simple input, edit existing names inline, and delete
 * specialties when no doctors are associated.  The list is fetched
 * from the server on mount.
 */
export default function SpecialtyList() {
  const { specialties, getSpecialties, addSpecialty, updateSpecialty, deleteSpecialty } = useAdmin();
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  useEffect(() => {
    getSpecialties();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await addSpecialty(newName.trim());
    setNewName('');
  };

  const startEdit = (spec) => {
    setEditingId(spec.id);
    setEditingName(spec.name);
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };
  const saveEdit = async (id) => {
    if (!editingName.trim()) return;
    await updateSpecialty(id, editingName.trim());
    cancelEdit();
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Specialties</h2>
      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New specialty name"
          className="border rounded px-3 py-2 flex-1"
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
              <th className="px-3 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {specialties.map((spec) => (
              <tr key={spec.id} className="odd:bg-white even:bg-gray-50">
                <td className="px-3 py-2 border">
                  {editingId === spec.id ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="border rounded px-2 py-1 w-full"
                    />
                  ) : (
                    <span>{spec.name}</span>
                  )}
                </td>
                <td className="px-3 py-2 border space-x-2 whitespace-nowrap">
                  {editingId === spec.id ? (
                    <>
                      <button
                        onClick={() => saveEdit(spec.id)}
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
                        onClick={() => startEdit(spec)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteSpecialty(spec.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {specialties.length === 0 && (
              <tr>
                <td colSpan="2" className="text-center py-4">
                  No specialties found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}