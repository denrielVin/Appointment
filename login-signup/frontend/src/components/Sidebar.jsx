import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaCalendarAlt, FaUserMd, FaUsers, FaClock, FaSignOutAlt, FaList, FaChartBar } from 'react-icons/fa';

const Sidebar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/admin/dashboard', icon: FaHome, label: 'Dashboard' },
    { path: '/admin/appointments', icon: FaCalendarAlt, label: 'Appointments' },
    { path: '/admin/doctors', icon: FaUserMd, label: 'Doctors' },
    { path: '/admin/patients', icon: FaUsers, label: 'Patients' },
    { path: '/admin/calendar', icon: FaClock, label: 'Calendar' },
    { path: '/admin/services', icon: FaList, label: 'Services' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-green-800 text-white shadow-lg">
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-8">Admin Panel</h1>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'bg-green-700 text-white'
                  : 'hover:bg-green-700/50'
              }`}
            >
              <item.icon className="text-xl" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
      
      <div className="absolute bottom-0 w-full p-6">
        <Link
          to="/login"
          className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-green-700/50 transition-colors"
        >
          <FaSignOutAlt className="text-xl" />
          <span>Logout</span>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar; 