import React, { useContext } from 'react'
import { AdminContext } from '../context/AdminContext'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'

const Navbar = () => {
  const { Token, setToken } = useContext(AdminContext)
  const navigate = useNavigate()

  const handleLogout = () => {
    if (Token) {
      setToken('')
      localStorage.removeItem('Token')
    }
    navigate('/')
  }

  return (
    <nav className="bg-white shadow border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo + Title */}
        <div className="flex items-center space-x-4">
          <img
            src={assets.admin_logo}
            alt="DoctorDesk Logo"
            className="h-10 w-10 object-contain"
          />
          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              {Token ? 'Admin Panel' : 'Doctor Panel'}
            </h1>
            <p className="text-sm text-gray-500">
              {Token
                ? 'Welcome, Administrator'
                : 'Welcome, Healthcare Professional'}
            </p>
          </div>
        </div>

        {/* User Badge + Logout */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-medium">
                {Token ? 'A' : 'D'}
              </span>
            </div>
            <span className="font-medium text-gray-700 hidden sm:inline">
              {Token ? 'Admin' : 'Doctor'}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow-sm transition-shadow duration-200"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
