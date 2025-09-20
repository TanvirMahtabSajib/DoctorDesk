// src/pages/Admin/Dashboard.jsx
import React, { useContext, useEffect, useState } from 'react';
import { AdminContext } from '../../context/AdminContext';
import {
  UserIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

export default function Dashboard() {
  const { Token } = useContext(AdminContext);
  const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalUsers: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
  });

  useEffect(() => {
    if (!Token) return;
    fetch(`${backendUrl}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${Token}` },
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) setStats(data.stats);
      })
      .catch(err => console.error('Failed to fetch stats:', err));
  }, [Token]);

  const cards = [
    {
      label: 'Total Doctors',
      value: stats.totalDoctors,
      icon: <UserIcon className="h-8 w-8 text-blue-500" />,
      border: 'border-blue-500',
    },
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: <UsersIcon className="h-8 w-8 text-purple-500" />,
      border: 'border-purple-500',
    },
    {
      label: 'Total Appointments',
      value: stats.totalAppointments,
      icon: <ClipboardDocumentListIcon className="h-8 w-8 text-green-500" />,
      border: 'border-green-500',
    },
    {
      label: 'Pending Appointments',
      value: stats.pendingAppointments,
      icon: <ClockIcon className="h-8 w-8 text-yellow-500" />,
      border: 'border-yellow-500',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon, border }) => (
          <div
            key={label}
            className={`
              flex items-center p-5 bg-white rounded-lg shadow hover:shadow-lg transition
              border-l-4 ${border}
            `}
          >
            <div className="mr-4">{icon}</div>
            <div>
              <p className="text-sm font-medium text-gray-500">{label}</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
