// App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/Context.jsx';
import NavBar from './components/NavBar.jsx';
import Login from './pages/Login.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx';
import AddPrescription from './pages/AddPrescription.jsx';
import DoctorProfile from './pages/DoctorProfile.jsx';
import ChamberDashboard from './pages/ChamberDashboard.jsx';

function App() {
  return (
    <AppProvider>
      <NavBar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/doctor/profile" element={<DoctorProfile />} />
        <Route path="/doctor/appointment/:id/prescription" element={<AddPrescription />} />
        <Route path="/chamber/dashboard" element={<ChamberDashboard />} />
      </Routes>
    </AppProvider>
  );
}

export default App;
