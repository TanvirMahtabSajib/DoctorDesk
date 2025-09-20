// src/components/Sidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const links = [
    { to: "/admin-dashboard", label: "Dashboard" },
    { to: "/add-doctor",      label: "Add Doctor" },
    { to: "/doctor-list",     label: "Doctors" },
    { to: "/all-appointments",label: "Appointments" },
    { to: "/specialties",     label: "Specialties" },
    { to: "/chambers",        label: "Chambers" },
    { to: "/timeslots",       label: "Timeslots" },
    {to: "/billing",       label: "Billing" },
    {to:"/prescriptions",       label: "Prescriptions" },
    // { to: "/billing",       label: "Billing" },
  ];

  return (
    <nav className="w-64 bg-white border-r shadow-sm">
      <ul className="space-y-1 p-4">
        {links.map(({ to, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                `block px-4 py-2 rounded transition ${
                  isActive
                    ? "bg-blue-100 text-blue-700 font-semibold"
                    : "hover:bg-gray-100 text-gray-700"
                }`
              }
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
