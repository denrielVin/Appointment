import React, { useState } from 'react';
import { FaUserMd, FaEnvelope, FaPhone, FaClock, FaEdit } from 'react-icons/fa';

const Docprofile = () => {
  const [profile] = useState({
    name: "Dr. Sarah Wilson",
    specialization: "Obstetrics & Gynecology",
    email: "dr.wilson@example.com",
    phone: "123-456-7890",
    schedule: "Mon-Fri, 9:00 AM - 5:00 PM",
    experience: "15 years",
    education: "MD - Obstetrics & Gynecology, University Medical School",
    about: "Experienced OB-GYN specialist with a focus on high-risk pregnancies and prenatal care. Dedicated to providing comprehensive women's healthcare services."
  });

  const [isEditing, setIsEditing] = useState(false);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-gray-600 mt-1">
          Manage your personal and professional information
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <FaUserMd className="w-16 h-16 text-blue-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{profile.name}</h2>
              <p className="text-blue-600 font-medium mt-1">{profile.specialization}</p>
              
              <div className="w-full mt-6 space-y-4">
                <div className="flex items-center text-gray-600">
                  <FaEnvelope className="w-5 h-5 mr-3" />
                  <span>{profile.email}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <FaPhone className="w-5 h-5 mr-3" />
                  <span>{profile.phone}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <FaClock className="w-5 h-5 mr-3" />
                  <span>{profile.schedule}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Professional Information</h3>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center text-blue-600 hover:text-blue-700"
              >
                <FaEdit className="w-5 h-5 mr-2" />
                {isEditing ? 'Save Changes' : 'Edit Profile'}
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Experience</h4>
                <p className="mt-1 text-gray-900">{profile.experience}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500">Education</h4>
                <p className="mt-1 text-gray-900">{profile.education}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500">About</h4>
                <p className="mt-1 text-gray-900">{profile.about}</p>
              </div>
            </div>
          </div>

          {/* Schedule Card */}
          <div className="bg-white rounded-lg shadow-md p-6 mt-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Working Hours</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Monday - Friday</span>
                <span className="text-gray-900 font-medium">9:00 AM - 5:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Saturday</span>
                <span className="text-gray-900 font-medium">9:00 AM - 1:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Sunday</span>
                <span className="text-gray-900 font-medium">Closed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Docprofile;