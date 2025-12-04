import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaCalendarAlt, FaUsers, FaUserMd, FaSignOutAlt, FaList } from 'react-icons/fa';

const DoctorSidebar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/doctor/dashboard', icon: FaHome, label: 'Dashboard' },
    { path: '/doctor/appointments', icon: FaCalendarAlt, label: 'My Appointments' },
    { path: '/doctor/services', icon: FaList, label: 'Services' },
    { path: '/doctor/patients', icon: FaUsers, label: 'My Patients' },
    { path: '/doctor/profile', icon: FaUserMd, label: 'Profile' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-blue-800 text-white shadow-lg">
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-8">Doctor Panel</h1>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'bg-blue-700 text-white'
                  : 'hover:bg-blue-700/50'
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
          className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-blue-700/50 transition-colors"
        >
          <FaSignOutAlt className="text-xl" />
          <span>Logout</span>
        </Link>
      </div>
    </div>
  );
};

export default DoctorSidebar; 