import React, { useState, useContext, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";
import { AppContext } from "../context/context";

const AuthForm = () => {
  const location = useLocation();
  const [mode, setMode] = useState(location.state?.mode || "Login");
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const navigate = useNavigate();

  // Sign-Up fields
  const [name, setName] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [gender, setGender] = useState("Not Specified");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const { setToken, setUser } = useContext(AppContext);
  // Common fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Reset all form fields
  const resetForm = () => {
    setName("");
    setAddressLine1("");
    setAddressLine2("");
    setGender("Not Specified");
    setDob("");
    setPhone("");
    setImageFile(null);
    setEmail("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === "Sign Up") {
        // Registration mode
        const formData = new FormData();
        formData.append("name", name);
        formData.append("email", email);
        formData.append("password", password);
        formData.append("address", JSON.stringify({ line1: addressLine1, line2: addressLine2 }));
        formData.append("gender", gender);
        formData.append("dob", dob);
        formData.append("phone", phone);
        if (imageFile) {
          formData.append("image", imageFile);
        }

        const { data } = await axios.post(`${backendUrl}/api/user/register`, formData);
        if (data.success) {
          toast.success("Account created successfully!");
          resetForm();
          setMode("Login");
        } else {
          toast.error(data.message);
        }
      } else {
        // Login mode
        const { data } = await axios.post(
          `${backendUrl}/api/user/login`,
          { email, password },
          { headers: { "Content-Type": "application/json" } }
        );
        if (data.success) {
          toast.success("Login successful!");
          setEmail("");
          setPassword("");
          setToken(data.token);
          setUser(data.user);
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          navigate("/");
        } else {
          toast.error(data.message);
        }
      }
    } catch (err) {
      console.error("Auth error:", err);
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const flipMode = (newMode) => {
    resetForm();
    setMode(newMode);
  };

  useEffect(() => {
    if (location.state?.mode) {
      setMode(location.state.mode);
    }
  }, [location.state?.mode]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          {mode === "Sign Up" ? "Create Account" : "Login"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "Sign Up" && (
            <>
              {/* Full Name */}
              <div>
                <label className="block text-sm mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border rounded"
                  placeholder="John Doe"
                />
              </div>
              {/* Address Lines */}
              <div>
                <label className="block text-sm mb-1">Address Line 1</label>
                <input
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  required
                  className="w-full px-3 py-2 border rounded"
                  placeholder="123 Main St"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Address Line 2</label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  className="w-full px-3 py-2 border rounded"
                  placeholder="Apt 4B"
                />
              </div>
              {/* Gender */}
              <div>
                <label className="block text-sm mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 border rounded"
                >
                  <option>Not Specified</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              {/* DOB */}
              <div>
                <label className="block text-sm mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              {/* Phone */}
              <div>
                <label className="block text-sm mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full px-3 py-2 border rounded"
                  placeholder="+8801XXXXXXXXX"
                />
              </div>
              {/* Profile Image */}
              <div>
                <label className="block text-sm mb-1">Profile Picture (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0])}
                  className="w-full"
                />
              </div>
            </>
          )}

          {/* Email & Password */}
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition">
            {mode === "Sign Up" ? "Create Account" : "Login"}
          </button>
        </form>

        {/* Toggle Mode Link */}
        <p className="mt-4 text-center text-sm text-gray-600">
          {mode === "Sign Up" ? (
            <>
              Already have an account?{" "}
              <button onClick={() => flipMode("Login")} className="text-indigo-600 hover:underline">
                Login
              </button>
            </>
          ) : (
            <>
              Don’t have an account?{" "}
              <button onClick={() => flipMode("Sign Up")} className="text-indigo-600 hover:underline">
                Sign Up
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default AuthForm;