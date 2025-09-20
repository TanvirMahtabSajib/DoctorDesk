// components/NavBar.jsx
import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/Context.jsx';

const NavBar = () => {
  const { doctor, chamber, logout } = useContext(AppContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-800 text-white p-4 flex justify-between items-center">
      <p className="text-xl font-semibold">
        Doctor-Chamber System
      </p>
      <div className="space-x-4">
        {!doctor && !chamber && (
          <Link to="/login" className="hover:underline">
            Login
          </Link>
        )}
        {doctor && (
          <>
            <Link to="/doctor/dashboard" className="hover:underline">
              Dashboard
            </Link>
            <Link to="/doctor/profile" className="hover:underline">
              Profile
            </Link>
            <button onClick={handleLogout} className="hover:underline">
              Logout
            </button>
          </>
        )}
        {chamber && (
          <>
            <Link to="/chamber/dashboard" className="hover:underline">
              Dashboard
            </Link>
            <button onClick={handleLogout} className="hover:underline">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
