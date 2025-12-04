import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaUser, FaFile, FaHeartbeat, FaSearch, FaNotesMedical, FaDownload, FaFilePdf } from 'react-icons/fa';
import axios from '../../utils/axiosConfig';
import UserLayout from '../../components/UserLayout';
import { generateMedicalRecordHTML, generateSingleMedicalRecordHTML, downloadHTMLAsPDF } from '../../utils/simplePdfGenerator';

const MedicalHistory = () => {
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [patientData, setPatientData] = useState({});

  useEffect(() => {
    fetchMedicalHistory();
    fetchPatientData();
  }, []);

  const fetchMedicalHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/users/my-medical-history', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setMedicalHistory(response.data);
    } catch (error) {
      console.error('Error fetching medical history:', error);
      if (error.response?.status === 404) {
        setMedicalHistory([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientData = async () => {
    try {
      const response = await axios.get('/api/users/patient-profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setPatientData(response.data);
    } catch (error) {
      console.error('Error fetching patient data:', error);
    }
  };

  const handleExportPDF = () => {
    if (medicalHistory.length === 0) {
      alert('No medical records to export');
      return;
    }

    try {
      const html = generateMedicalRecordHTML(patientData, medicalHistory);
      downloadHTMLAsPDF(html, `Medical_Records_${patientData.name || 'Patient'}_${new Date().toISOString().split('T')[0]}`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF report');
    }
  };

  const handleSingleRecordPDF = (record) => {
    try {
      const html = generateSingleMedicalRecordHTML(patientData, record);
      const recordDate = new Date(record.appointment_date).toISOString().split('T')[0];
      downloadHTMLAsPDF(html, `Medical_Record_${patientData.name || 'Patient'}_${recordDate}`);
    } catch (error) {
      console.error('Error generating single record PDF:', error);
      alert('Error generating PDF report');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const filteredHistory = medicalHistory.filter(record =>
    record.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.doctor_notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.service_type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading medical history...</div>
      </div>
    );
  }

  return (
    <UserLayout>
      <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <FaNotesMedical className="text-blue-600 text-2xl mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">My Medical History</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by diagnosis, notes, or service..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
              </div>
              <button
                onClick={handleExportPDF}
                disabled={medicalHistory.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                title="Export ALL medical records as PDF"
              >
                <FaFilePdf />
                Export All Records
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12">
              <FaFile className="mx-auto text-gray-400 text-5xl mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {medicalHistory.length === 0 ? 'No Medical Records Yet' : 'No Records Found'}
              </h3>
              <p className="text-gray-500">
                {medicalHistory.length === 0 
                  ? 'Your medical records will appear here after your appointments are completed by the doctor.'
                  : 'Try adjusting your search criteria to find specific records.'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredHistory.map((record) => (
                <div key={record.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-3">
                        <FaCalendarAlt className="text-blue-600 mr-2" />
                        <span className="text-lg font-semibold text-gray-900">
                          {formatDate(record.appointment_date)}
                        </span>
                        <span className="ml-2 text-sm text-gray-500">
                          at {formatTime(record.time_slot)}
                        </span>
                        <span className="ml-4 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {record.service_type}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {record.diagnosis && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-1">Diagnosis</h4>
                            <p className="text-gray-700 text-sm">{record.diagnosis}</p>
                          </div>
                        )}

                        {record.treatment_given && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-1">Treatment Given</h4>
                            <p className="text-gray-700 text-sm">{record.treatment_given}</p>
                          </div>
                        )}

                        {record.recommendations && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-1">Recommendations</h4>
                            <p className="text-gray-700 text-sm">{record.recommendations}</p>
                          </div>
                        )}

                        {record.next_appointment_suggestion && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-1">Next Appointment</h4>
                            <p className="text-gray-700 text-sm">{record.next_appointment_suggestion}</p>
                          </div>
                        )}
                      </div>

                      {record.doctor_notes && (
                        <div className="mb-4">
                          <h4 className="font-medium text-gray-900 mb-1">Medical Notes</h4>
                          <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded-lg">
                            {record.doctor_notes}
                          </p>
                        </div>
                      )}

                      {record.vital_signs && Object.values(record.vital_signs).some(value => value) && (
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <FaHeartbeat className="text-red-500" />
                          <span>Vital signs recorded</span>
                        </div>
                      )}
                    </div>

                    <div className="ml-4 flex flex-col gap-2">
                      <button
                        onClick={() => {
                          setSelectedRecord(record);
                          setShowDetailsModal(true);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        View Full Details
                      </button>
                      <button
                        onClick={() => handleSingleRecordPDF(record)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        title="Export this record as PDF"
                      >
                        <FaFilePdf className="text-xs" />
                        Export PDF
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  Medical Record Details
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {formatDate(selectedRecord.appointment_date)} at {formatTime(selectedRecord.time_slot)}
                  <span className="ml-2 text-blue-600">• {selectedRecord.service_type}</span>
                </p>
              </div>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Medical Information */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-lg font-medium text-gray-900 border-b pb-2 mb-3">Medical Information</h4>
                  
                  {selectedRecord.doctor_notes && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Doctor's Notes</label>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-gray-700">{selectedRecord.doctor_notes}</p>
                      </div>
                    </div>
                  )}

                  {selectedRecord.diagnosis && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Diagnosis</label>
                      <p className="text-gray-700">{selectedRecord.diagnosis}</p>
                    </div>
                  )}

                  {selectedRecord.treatment_given && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Treatment Given</label>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-gray-700">{selectedRecord.treatment_given}</p>
                      </div>
                    </div>
                  )}

                  {selectedRecord.recommendations && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Recommendations</label>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-gray-700">{selectedRecord.recommendations}</p>
                      </div>
                    </div>
                  )}

                  {selectedRecord.next_appointment_suggestion && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Next Appointment Suggestion</label>
                      <p className="text-gray-700">{selectedRecord.next_appointment_suggestion}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column - Vital Signs */}
              <div className="space-y-4">
                <h4 className="text-lg font-medium text-gray-900 border-b pb-2">Vital Signs</h4>
                
                {selectedRecord.vital_signs && Object.values(selectedRecord.vital_signs).some(value => value) ? (
                  <div className="space-y-3">
                    {selectedRecord.vital_signs.blood_pressure && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm font-medium text-gray-700">Blood Pressure</span>
                        <span className="text-sm text-gray-600">{selectedRecord.vital_signs.blood_pressure}</span>
                      </div>
                    )}
                    {selectedRecord.vital_signs.heart_rate && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm font-medium text-gray-700">Heart Rate</span>
                        <span className="text-sm text-gray-600">{selectedRecord.vital_signs.heart_rate}</span>
                      </div>
                    )}
                    {selectedRecord.vital_signs.temperature && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm font-medium text-gray-700">Temperature</span>
                        <span className="text-sm text-gray-600">{selectedRecord.vital_signs.temperature}</span>
                      </div>
                    )}
                    {selectedRecord.vital_signs.weight && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm font-medium text-gray-700">Weight</span>
                        <span className="text-sm text-gray-600">{selectedRecord.vital_signs.weight}</span>
                      </div>
                    )}
                    {selectedRecord.vital_signs.height && (
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm font-medium text-gray-700">Height</span>
                        <span className="text-sm text-gray-600">{selectedRecord.vital_signs.height}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No vital signs recorded for this appointment.</p>
                )}

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h5 className="font-medium text-gray-900 mb-2">Record Information</h5>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Created: {new Date(selectedRecord.created_at).toLocaleString()}</p>
                    {selectedRecord.updated_at !== selectedRecord.created_at && (
                      <p>Updated: {new Date(selectedRecord.updated_at).toLocaleString()}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-between">
              <button
                onClick={() => handleSingleRecordPDF(selectedRecord)}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                title="Export this record as PDF"
              >
                <FaFilePdf />
                Export PDF
              </button>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </UserLayout>
  );
};

export default MedicalHistory;
