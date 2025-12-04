import React, { useState, useEffect } from 'react';
import axios from '../../utils/axiosConfig';
import { FaEye, FaSearch, FaFilePdf } from 'react-icons/fa';
import { generateMedicalRecordHTML, downloadHTMLAsPDF } from '../../utils/simplePdfGenerator';

function Adminpatient() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientProfile, setPatientProfile] = useState(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await axios.get('/api/admin/patients');
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const handleViewDetails = async (patient) => {
    try {
      const response = await axios.get(`/api/admin/patient-profile/${patient.user_id}`);
      setPatientProfile(response.data);
      setSelectedPatient(patient);
      setShowModal(true);
    } catch (error) {
      console.error('Error fetching patient profile:', error);
    }
  };

  const handleDownloadMedicalRecords = async (patient) => {
    try {
      // Get patient's profile first to get patient_id
      const profileResponse = await axios.get(`/api/admin/patient-profile/${patient.user_id}`);
      const patientProfile = profileResponse.data;
      
      // Get medical records using patient_id
      const recordsResponse = await axios.get(`/api/admin/medical-records/patient/${patientProfile.id}`);
      
      if (recordsResponse.data && recordsResponse.data.medical_records && recordsResponse.data.medical_records.length > 0) {
        const { patient_info, medical_records } = recordsResponse.data;
        
        // Generate comprehensive PDF with all records
        const html = generateMedicalRecordHTML(patient_info, medical_records);
        const filename = `Medical_Records_${patient.name.replace(/\s+/g, '_')}_Complete_History`;
        
        downloadHTMLAsPDF(html, filename);
      } else {
        alert('No medical records found for this patient.');
      }
    } catch (error) {
      console.error('Error downloading medical records:', error);
      if (error.response?.status === 404) {
        alert('No medical records found for this patient.');
      } else {
        alert('Error downloading medical records. Please try again.');
      }
    }
  };

  const filteredPatients = patients.filter(patient =>
    patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Patients Management</h1>
            <p className="text-gray-600 mt-1">
              View and manage patient information
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {['Name', 'Email', 'Phone', 'Age', 'Last Visit', 'Actions'].map((header) => (
                  <th
                    key={header}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{patient.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{patient.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{patient.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{patient.age}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {patient.last_visit ? new Date(patient.last_visit).toLocaleDateString() : 'Never'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => handleViewDetails(patient)}
                        className="text-green-600 hover:text-green-900 flex items-center px-2 py-1 rounded hover:bg-green-50"
                        title="View Patient Profile"
                      >
                        <FaEye className="mr-1" /> Profile
                      </button>
                      <button
                        onClick={() => handleDownloadMedicalRecords(patient)}
                        className="text-blue-600 hover:text-blue-900 flex items-center px-2 py-1 rounded hover:bg-blue-50"
                        title="Download Complete Medical Records"
                      >
                        <FaFilePdf className="mr-1" /> Records PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && selectedPatient && patientProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Patient Profile</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-500">Full Name</label>
                    <p className="text-gray-900">{selectedPatient.name}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Age</label>
                    <p className="text-gray-900">{patientProfile.age}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Gender</label>
                    <p className="text-gray-900">{patientProfile.gender}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Blood Type</label>
                    <p className="text-gray-900">{patientProfile.blood_type || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-500">Email</label>
                    <p className="text-gray-900">{selectedPatient.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Phone</label>
                    <p className="text-gray-900">{patientProfile.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Address</label>
                    <p className="text-gray-900">{patientProfile.address || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold mb-4">Medical History</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="text-sm text-gray-500">Total Visits</label>
                    <p className="text-2xl font-semibold text-gray-900">{patientProfile.total_visits}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="text-sm text-gray-500">Last Visit</label>
                    <p className="text-2xl font-semibold text-gray-900">
                      {patientProfile.last_visit ? new Date(patientProfile.last_visit).toLocaleDateString() : 'Never'}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="text-sm text-gray-500">Medical Conditions</label>
                    <p className="text-gray-900">{patientProfile.medical_conditions || 'None reported'}</p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold mb-4">Additional Information</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="text-sm text-gray-500">Notes</label>
                  <p className="text-gray-900 mt-1">{patientProfile.notes || 'No additional notes'}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Adminpatient;