// src/components/Navbar.jsx
import React, { useContext, useState } from "react";
import { assets } from "../assets/assets.js";
import { NavLink, useNavigate } from "react-router-dom";
import { AppContext } from "../context/context.jsx";

const Navbar = () => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const { token, setToken, user, setUser } = useContext(AppContext);

  const logout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <div className="flex items-center justify-between text-sm py-4 mb-5 border-b border-gray-300">
      <img onClick={() => navigate("/")} className="w-44 cursor-pointer" src={assets.logo} alt="Logo" />
      <ul className="hidden md:flex items-center gap-8 font-medium">
        
        <NavLink
          to="/"
          className={({ isActive }) =>
            `py-1 relative transition-colors duration-200 ${isActive ? "text-primary" : "text-gray-700 hover:text-primary"}`
          }
        >
          <li>Home</li>
        </NavLink>
        <NavLink
          to="/doctors"
          className={({ isActive }) =>
            `py-1 relative transition-colors duration-200 ${isActive ? "text-primary" : "text-gray-700 hover:text-primary"}`
          }
        >
          <li>All Doctors</li>
        </NavLink>
        <NavLink
          to="/about"
          className={({ isActive }) =>
            `py-1 relative transition-colors duration-200 ${isActive ? "text-primary" : "text-gray-700 hover:text-primary"}`
          }
        >
          <li>About</li>
        </NavLink>
        <NavLink
          to="/contact"
          className={({ isActive }) =>
            `py-1 relative transition-colors duration-200 ${isActive ? "text-primary" : "text-gray-700 hover:text-primary"}`
          }
        >
          <li>Contact Us</li>
        </NavLink>
      </ul>
      <div className="flex items-center gap-4">
        {token ? (
          <div className="flex items-center gap-2 cursor-pointer group relative">
            <img className="w-8 h-8 rounded-full object-cover" src={user.image ? user.image : assets.default_user} alt="Profile" />
            <img className="w-2.5" src={assets.dropdown_icon} alt="Dropdown" />
            <div className="absolute top-0 right-0 pt-14 text-base font-medium text-gray-600 z-20 hidden group-hover:block">
              <div className="min-w-48 bg-white rounded-lg shadow-lg flex flex-col gap-2 p-4 border border-gray-200">
                <p onClick={() => navigate("/my-profile")} className="hover:text-primary cursor-pointer py-2 px-2 rounded transition-colors duration-200">
                  My Profile
                </p>
                <p onClick={() => navigate("/my-appointments")} className="hover:text-primary cursor-pointer py-2 px-2 rounded transition-colors duration-200">
                  My Appointments
                </p>
                <p onClick={() => navigate("/my-prescriptions")} className="hover:text-primary cursor-pointer py-2 px-2 rounded transition-colors duration-200">
                  My Prescriptions
                </p>
                <hr className="border-gray-200" />
                <p onClick={logout} className="hover:text-red-500 cursor-pointer py-2 px-2 rounded transition-colors duration-200">
                  Logout
                </p>
              </div>
            </div>
          </div>
        ) : (
          <button onClick={() => navigate("/login")} className="bg-primary text-white px-8 py-3 rounded-full font-medium hidden md:block hover:bg-primary-dark transition-colors duration-200">
            Sign in
          </button>
        )}
        <img onClick={() => setShowMenu(!showMenu)} className="w-6 md:hidden cursor-pointer" src={assets.menu_icon} alt="Menu" />
        {showMenu && (
          <div className="md:hidden absolute top-16 right-0 bg-white rounded-lg shadow-lg border border-gray-200 z-50 min-w-48">
            <div className="flex flex-col p-2">
              <NavLink
                to="/"
                onClick={() => setShowMenu(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded hover:bg-gray-100 transition-colors duration-200 ${isActive ? "text-primary" : "text-gray-700"}`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/doctors"
                onClick={() => setShowMenu(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded hover:bg-gray-100 transition-colors duration-200 ${isActive ? "text-primary" : "text-gray-700"}`
                }
              >
                All Doctors
              </NavLink>
              <NavLink
                to="/about"
                onClick={() => setShowMenu(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded hover:bg-gray-100 transition-colors duration-200 ${isActive ? "text-primary" : "text-gray-700"}`
                }
              >
                About
              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setShowMenu(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded hover:bg-gray-100 transition-colors duration-200 ${isActive ? "text-primary" : "text-gray-700"}`
                }
              >
                Contact Us
              </NavLink>

              {token ? (
                <>
                  <hr className="border-gray-200 my-2" />
                  <p
                    onClick={() => {
                      navigate("/my-profile");
                      setShowMenu(false);
                    }}
                    className="px-4 py-3 rounded hover:bg-gray-100 cursor-pointer transition-colors duration-200 text-gray-700"
                  >
                    My Profile
                  </p>
                  <p
                    onClick={() => {
                      navigate("/my-appointments");
                      setShowMenu(false);
                    }}
                    className="px-4 py-3 rounded hover:bg-gray-100 cursor-pointer transition-colors duration-200 text-gray-700"
                  >
                    My Appointments
                  </p>
                  <p
                    onClick={() => {
                      logout();
                      setShowMenu(false);
                    }}
                    className="px-4 py-3 rounded hover:bg-gray-100 cursor-pointer transition-colors duration-200 text-gray-700"
                  >
                    Logout
                  </p>
                </>
              ) : (
                <>
                  <hr className="border-gray-200 my-2" />
                  <button
                    onClick={() => {
                      navigate("/login", { state: { mode: "Login" } });
                      setShowMenu(false);
                    }}
                    className="mx-2 mb-2 bg-primary text-white py-2 px-4 rounded-full font-medium hover:bg-primary-dark transition-colors duration-200"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;