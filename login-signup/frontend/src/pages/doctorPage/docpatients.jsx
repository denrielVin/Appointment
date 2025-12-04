import React, { useState, useEffect } from 'react';
import { FaSearch, FaSpinner, FaExclamationTriangle, FaUser, FaWalking, FaEye, FaSort, FaSortUp, FaSortDown, FaFilePdf } from 'react-icons/fa';
import { generateMedicalRecordHTML, downloadHTMLAsPDF } from '../../utils/simplePdfGenerator';
import axios from '../../utils/axiosConfig';

const Docpatients = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      console.log('Fetching patients for doctor...');
      const response = await axios.get('/api/doctors/patients');
      console.log('Patients fetched:', response.data);
      setPatients(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching patients:', err);
      let errorMessage = 'Failed to load patients';
      if (err.response?.status === 401) {
        errorMessage = 'Authentication failed. Please login again.';
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      setError(errorMessage);
      setLoading(false);
    }
  };

  // Sort patients
  const sortedPatients = [...patients].sort((a, b) => {
    let aValue = a[sortField] || '';
    let bValue = b[sortField] || '';
    
    // Handle different data types
    if (sortField === 'total_appointments') {
      aValue = parseInt(aValue) || 0;
      bValue = parseInt(bValue) || 0;
    } else if (sortField === 'last_visit' || sortField === 'next_appointment') {
      aValue = new Date(aValue || '1900-01-01');
      bValue = new Date(bValue || '1900-01-01');
    } else {
      aValue = aValue.toString().toLowerCase();
      bValue = bValue.toString().toLowerCase();
    }
    
    if (sortDirection === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Filter patients
  const filteredPatients = sortedPatients.filter(patient =>
    patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Get sort icon
  const getSortIcon = (field) => {
    if (sortField !== field) return <FaSort className="opacity-50" />;
    return sortDirection === 'asc' ? <FaSortUp /> : <FaSortDown />;
  };

  // Format date helper function
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleDownloadPatientMedicalHistory = async (patient) => {
    // For registered patients, use their actual patient ID
    if (patient.patient_type === 'registered' && patient.id) {
      try {
        const response = await axios.get(`/api/doctors/patient-medical-history/${patient.id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (response.data && response.data.length > 0) {
          // Create patient info
          const patientData = {
            name: patient.name,
            email: patient.email || 'N/A',
            phone: patient.phone || 'N/A',
            age: patient.age || 'N/A',
            gender: patient.gender || 'N/A',
            address: 'N/A'
          };
          
          // Generate comprehensive PDF with all records
          const html = generateMedicalRecordHTML(patientData, response.data);
          downloadHTMLAsPDF(html, `Medical_Records_${patient.name.replace(/\s+/g, '_')}_Complete_History`);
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
    } else {
      alert('Medical history download is only available for registered patients with complete profiles.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <FaSpinner className="animate-spin text-blue-600 text-3xl" />
        <span className="ml-3 text-gray-600">Loading patients...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
        <div className="flex items-center">
          <FaExclamationTriangle className="text-red-500 mr-2" />
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Patients</h1>
        <p className="text-gray-600 mt-1">
          View and manage all patient records including walk-ins ({patients.length} total)
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search patients by name, phone, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </div>
      </div>

      {patients.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No patients found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('patient_type')}
                      className="flex items-center space-x-1 hover:text-gray-700"
                    >
                      <span>Type</span>
                      {getSortIcon('patient_type')}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('name')}
                      className="flex items-center space-x-1 hover:text-gray-700"
                    >
                      <span>Patient Name</span>
                      {getSortIcon('name')}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact Info
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Demographics
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('total_appointments')}
                      className="flex items-center space-x-1 hover:text-gray-700"
                    >
                      <span>Appointments</span>
                      {getSortIcon('total_appointments')}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('last_visit')}
                      className="flex items-center space-x-1 hover:text-gray-700"
                    >
                      <span>Last Visit</span>
                      {getSortIcon('last_visit')}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Next Appointment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPatients.map((patient) => (
                  <tr key={`${patient.patient_type}-${patient.id}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {patient.patient_type === 'walk_in' ? (
                          <div className="flex items-center">
                            <FaWalking className="w-5 h-5 text-orange-500 mr-2" />
                            <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
                              Walk-in
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <FaUser className="w-5 h-5 text-blue-500 mr-2" />
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                              Registered
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{patient.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {patient.phone && <div>📞 {patient.phone}</div>}
                        {patient.email && <div className="text-gray-500">✉️ {patient.email}</div>}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {patient.age && <div>Age: {patient.age}</div>}
                        {patient.gender && <div className="text-gray-500 capitalize">{patient.gender}</div>}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {patient.total_appointments || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(patient.last_visit)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {patient.next_appointment ? formatDate(patient.next_appointment) : 'None scheduled'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            // TODO: Implement view full profile functionality
                            console.log('View profile for patient:', patient.id);
                          }}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          <FaEye className="w-3 h-3 mr-1" />
                          View
                        </button>
                        <button
                          onClick={() => handleDownloadPatientMedicalHistory(patient)}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-green-600 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                          title="Download Complete Medical Records"
                        >
                          <FaFilePdf className="w-3 h-3 mr-1" />
                          Records PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination info */}
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <span className="text-sm text-gray-700">
                Showing {filteredPatients.length} of {patients.length} patients
              </span>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{filteredPatients.length}</span> of{' '}
                  <span className="font-medium">{patients.length}</span> patients
                </p>
              </div>
              <div>
                {searchTerm && (
                  <span className="text-sm text-gray-500">
                    Filtered by: "{searchTerm}"
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredPatients.length === 0 && patients.length > 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No patients match your search criteria.</p>
          <button
            onClick={() => setSearchTerm('')}
            className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
};

export default Docpatients;