// src/pages/Login.jsx
import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AppContext } from '../context/Context.jsx';

const Login = () => {
  const location = useLocation();
  const [mode, setMode] = useState(location.state?.mode || 'Doctor');
  const navigate = useNavigate();
  const { loginDoctor, loginChamber } = useContext(AppContext);

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  const resetForm = () => {
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error('Please provide both email and password');
      return;
    }
    try {
      if (mode === 'Doctor') {
        await loginDoctor(email, password);
        toast.success('Doctor login successful');
        resetForm();
        navigate('/doctor/dashboard');
      } else {
        await loginChamber(email, password);
        toast.success('Chamber login successful');
        resetForm();
        navigate('/chamber/dashboard');
      }
    } catch (err) {
      toast.error('Login failed: ' + (err.message || 'Please try again'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white shadow-md rounded p-6 w-full max-w-md">
        <h1 className="text-2xl font-semibold mb-4 text-center">Login</h1>
        <div className="mb-4 flex justify-center space-x-4">
          {['Doctor','Chamber'].map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded ${
                mode===m ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full border rounded px-3 py-2"
            required
          />
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded"
          >
            Sign In as {mode}
          </button>
        </form>
        {/* Toast notifications container */}
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      </div>
    </div>
  );
};

export default Login;
