import React, { useState, useEffect } from 'react';
import { FaCalendarCheck, FaUserAlt, FaClock, FaExclamationTriangle } from 'react-icons/fa';
import axios from '../../utils/axiosConfig';

const Dochome = () => {
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalAppointments: 0,
    pendingRequests: 0,
    completedAppointments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctorStats();
  }, []);

  const fetchDoctorStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/doctors/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching doctor stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    {
      title: "Today's Appointments",
      value: loading ? "..." : stats.todayAppointments.toString(),
      icon: FaCalendarCheck,
      color: "border-l-4 border-blue-500"
    },
    {
      title: "Total Appointments",
      value: loading ? "..." : stats.totalAppointments.toString(),
      icon: FaUserAlt,
      color: "border-l-4 border-green-500"
    },
    {
      title: "Pending Requests",
      value: loading ? "..." : stats.pendingRequests.toString(),
      icon: FaExclamationTriangle,
      color: "border-l-4 border-yellow-500"
    },
    {
      title: "Completed Appointments",
      value: loading ? "..." : stats.completedAppointments.toString(),
      icon: FaClock,
      color: "border-l-4 border-red-500"
    }
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <div key={index} className={`bg-white rounded-lg shadow-md p-6 ${stat.color}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{stat.title}</p>
                <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
              </div>
              <stat.icon className={`text-4xl ${stat.color.replace('border-l-4', 'text')}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity Section */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
              <div>
                <p className="font-medium">Dashboard Statistics Updated</p>
                <p className="text-sm text-gray-500">Real-time data from appointment system</p>
              </div>
              <span className="text-sm text-gray-500">Just now</span>
            </div>
            <div className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
              <div>
                <p className="font-medium">Appointment Management Active</p>
                <p className="text-sm text-gray-500">Ready to manage patient appointments</p>
              </div>
              <span className="text-sm text-gray-500">1 minute ago</span>
            </div>
            <div className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors">
              <div>
                <p className="font-medium">System Connected</p>
                <p className="text-sm text-gray-500">Connected to appointment database</p>
              </div>
              <span className="text-sm text-gray-500">5 minutes ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dochome;