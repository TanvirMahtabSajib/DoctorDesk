import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Context
import AdminContextProvider, { AdminContext } from './context/AdminContext.jsx';

// Layout components
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';

// Pages
import Login from './pages/login.jsx';
import Dashboard from './pages/Admin/Dashboard.jsx';
import AddDoctor from './pages/Admin/AddDoctor.jsx';
import DoctorsList from './pages/Admin/DoctorsList.jsx';
import AllAppointments from './pages/Admin/AllAppointments.jsx';
import SpecialtyList from './pages/Admin/SpecialtyList.jsx';
import ChambersList from './pages/Admin/ChambersList.jsx';
import TimeslotList from './pages/Admin/TimeslotList.jsx';
import BillingList from './pages/Admin/billing.jsx';
import PrescriptionsList from './pages/Admin/PrescriptionsList.jsx';


/*
 * Main application component.  It wraps the router and context provider
 * together so that all pages have access to admin state and actions.
 * When the admin is not authenticated the login page is shown; once
 * authenticated the dashboard and various management pages become
 * accessible via the sidebar.  ToastContainer is placed at the top
 * level so notifications can be triggered from anywhere in the app.
 */
export default function App() {
  return (
    <AdminContextProvider>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <AppContent />
    </AdminContextProvider>
  );
}

/**
 * Separate component to consume the admin context and render routes
 * accordingly.  If the app is still loading (checking for a stored
 * token) we display a simple loading message.  When authenticated
 * the dashboard and management pages are wrapped with the navbar
 * and sidebar; otherwise only the login page is reachable.
 */
function AppContent() {
  const { Token, loading } = useContext(AdminContext);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p>Loading application...</p>
      </div>
    );
  }

  return (
    <>
      {Token ? (
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <div className="flex flex-1">
            <Sidebar />
            <main className="flex-1 p-6 bg-gray-50 overflow-auto">
              <Routes>
                <Route path="/" element={<Navigate to="/admin-dashboard" />} />
                <Route path="/admin-dashboard" element={<Dashboard />} />
                <Route path="/add-doctor" element={<AddDoctor />} />
                <Route path="/doctor-list" element={<DoctorsList />} />
                <Route path="/all-appointments" element={<AllAppointments />} />
                <Route path="/specialties" element={<SpecialtyList />} />
                <Route path="/chambers" element={<ChambersList />} />
                <Route path="/timeslots" element={<TimeslotList />} />
                <Route path="*" element={<div>Page not found</div>} />
                <Route path="/billing" element={<BillingList />} />
                <Route path="/prescriptions" element={<PrescriptionsList />} />

              </Routes>
            </main>
          </div>
        </div>
      ) : (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      )}
    </>
  );
}