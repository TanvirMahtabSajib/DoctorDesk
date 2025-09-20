// src/pages/MyProfile.jsx
import React, { useState, useContext, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/context.jsx";
import { assets } from "../assets/assets";

const MyProfile = () => {
  const { user, setUser } = useContext(AppContext);
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [local, setLocal] = useState(null);
  const [isEdit, setIsEdit] = useState(false);

  // Initialize local state with user data when available
  useEffect(() => {
    if (user) {
      setLocal({ ...user, newImageFile: null });
    }
  }, [user]);

  const handleInputChange = (field, value) => {
    if (field.startsWith("address.")) {
      const key = field.split(".")[1];
      setLocal((prev) => ({
        ...prev,
        address: { ...prev.address, [key]: value },
      }));
    } else {
      setLocal((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleImageChange = (file) => {
    setLocal((prev) => ({ ...prev, newImageFile: file }));
  };

  const handleSave = async () => {
    try {
      let response;
      if (local.newImageFile) {
        // If a new image is selected, use FormData for multipart upload
        const formData = new FormData();
        formData.append("name", local.name);
        formData.append("email", local.email);
        formData.append("phone", local.phone);
        formData.append("gender", local.gender);
        formData.append("dob", local.dob);
        formData.append("address", JSON.stringify(local.address));
        formData.append("image", local.newImageFile);
        response = await axios.put(`${backendUrl}/api/user/update/${user.id}`, formData);
      } else {
        // No image change, send JSON
        const payload = {
          name: local.name,
          email: local.email,
          phone: local.phone,
          gender: local.gender,
          dob: local.dob,
          address: local.address,
          image: local.image,
        };
        response = await axios.put(`${backendUrl}/api/user/update/${user.id}`, payload, {
          headers: { "Content-Type": "application/json" },
        });
      }
      const { data } = response;
      if (data.success) {
        setUser(data.user);
        toast.success("Profile updated successfully!");
        setIsEdit(false);
      } else {
        toast.error(data.message || "Update failed");
      }
    } catch (err) {
      console.error("Profile update error:", err);
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleCancel = () => {
    setIsEdit(false);
    setLocal({ ...user, newImageFile: null });
  };

  if (!local) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header with Edit/Save buttons */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">My Profile</h1>
            {!isEdit ? (
              <button onClick={() => setIsEdit(true)} className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100">
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={handleSave} className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">
                  Save Information
                </button>
                <button onClick={handleCancel} className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600">
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Profile content */}
        <div className="p-6">
          {/* Profile Image and Name */}
          <div className="flex items-center mb-8">
            <div className="relative">
              <img
                src={
                  local.newImageFile
                    ? URL.createObjectURL(local.newImageFile)
                    : local.image || assets.default_logo
                }
                alt="profile"
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
              />
              {isEdit && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageChange(e.target.files[0])}
                  className="absolute bottom-0 right-0 opacity-0 w-full h-full cursor-pointer"
                />
              )}
            </div>
            <div className="ml-6 flex-1">
              {!isEdit ? (
                <h2 className="text-2xl font-bold text-gray-800">{local.name}</h2>
              ) : (
                <input
                  type="text"
                  value={local.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="text-2xl font-bold text-gray-800 bg-gray-50 border rounded px-3 py-2 w-full"
                />
              )}
            </div>
          </div>

          {/* Detail fields grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Email" value={local.email} isEdit={isEdit} type="email" onChange={(v) => handleInputChange("email", v)} />
            <Field label="Phone" value={local.phone} isEdit={isEdit} type="tel" onChange={(v) => handleInputChange("phone", v)} />
            <Field
              label="Gender"
              value={local.gender}
              isEdit={isEdit}
              type="select"
              options={["Not Specified", "Male", "Female", "Other"]}
              onChange={(v) => handleInputChange("gender", v)}
            />
            <Field label="Date of Birth" value={local.dob} isEdit={isEdit} type="date" onChange={(v) => handleInputChange("dob", v)} />

            {/* Address fields */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-gray-700">Address</label>
              {!isEdit ? (
                <div className="bg-gray-50 px-3 py-2 rounded-lg text-gray-600">
                  <p>{local.address.line1}</p>
                  <p>{local.address.line2}</p>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    value={local.address.line1}
                    onChange={(e) => handleInputChange("address.line1", e.target.value)}
                    placeholder="Line 1"
                    className="w-full px-3 py-2 border rounded"
                  />
                  <input
                    type="text"
                    value={local.address.line2}
                    onChange={(e) => handleInputChange("address.line2", e.target.value)}
                    placeholder="Line 2"
                    className="w-full px-3 py-2 border rounded"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Reusable field component for label + input/select or static text */
const Field = ({ label, value, isEdit, type, options = [], onChange }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    {!isEdit ? (
      <p className="bg-gray-50 px-3 py-2 rounded-lg text-gray-600">{value}</p>
    ) : type === "select" ? (
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-3 py-2 border rounded">
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    ) : (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border rounded"
      />
    )}
  </div>
);

export default MyProfile;