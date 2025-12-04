import React, { useState, useEffect } from 'react';
import { FaCheck, FaTimes, FaClock, FaPlay, FaCheckCircle, FaSearch, FaFilter, FaCalendarAlt, FaUndo, FaFilePdf } from 'react-icons/fa';
import { generateSingleMedicalRecordHTML, downloadHTMLAsPDF } from '../../utils/simplePdfGenerator';
import axios from '../../utils/axiosConfig';

const Docappointment = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [showUndo, setShowUndo] = useState(false);
  const [undoData, setUndoData] = useState(null);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTime, setFollowUpTime] = useState('');
  const [followUpService, setFollowUpService] = useState('');
  const [services, setServices] = useState([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelNote, setCancelNote] = useState('');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAppointmentDetails, setSelectedAppointmentDetails] = useState(null);
  
  // Medical notes modal states
  const [showMedicalNotesModal, setShowMedicalNotesModal] = useState(false);
  const [medicalNotes, setMedicalNotes] = useState({
    doctor_notes: '',
    diagnosis: '',
    treatment_given: '',
    recommendations: '',
    next_appointment_suggestion: '',
    vital_signs: {
      blood_pressure: '',
      heart_rate: '',
      temperature: '',
      weight: '',
      height: ''
    }
  });

  useEffect(() => {
    fetchAppointments();
    fetchServices();
  }, []);

  useEffect(() => {
    if (showUndo) {
      const timer = setTimeout(() => {
        setShowUndo(false);
        setUndoData(null);
      }, 5000); // Hide undo after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [showUndo]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/doctors/appointments', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get('/api/doctors/services', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setServices(response.data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const handleAppointmentStatus = async (id, newStatus) => {
    if (newStatus === 'cancelled') {
      // For cancellation, show the cancel modal
      const currentAppointment = appointments.find(apt => apt.id === id);
      setSelectedAppointment(currentAppointment);
      setShowCancelModal(true);
      return;
    }

    if (newStatus === 'completed') {
      // For completion, show the medical notes modal
      const currentAppointment = appointments.find(apt => apt.id === id);
      setSelectedAppointment(currentAppointment);
      setShowMedicalNotesModal(true);
      return;
    }

    try {
      // Find the current appointment to store for undo
      const currentAppointment = appointments.find(apt => apt.id === id);
      const previousStatus = currentAppointment.appointment_status;

      // Store undo data
      setUndoData({
        appointmentId: id,
        previousStatus: previousStatus,
        newStatus: newStatus,
        patientName: currentAppointment.patient_name
      });

      await axios.put('/api/doctors/updateAppointmentStatus', {
        id,
        status: newStatus
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      fetchAppointments();
      setShowStatusModal(false);
      setSelectedAppointment(null);
      setShowUndo(true);
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  };

  const handleUndo = async () => {
    if (!undoData) return;

    try {
      await axios.put('/api/doctors/updateAppointmentStatus', {
        id: undoData.appointmentId,
        status: undoData.previousStatus
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      fetchAppointments();
      setShowUndo(false);
      setUndoData(null);
    } catch (error) {
      console.error('Error undoing status change:', error);
    }
  };

  // Date filtering functions
  const isToday = (date) => {
    const today = new Date();
    const appointmentDate = new Date(date);
    return (
      appointmentDate.getDate() === today.getDate() &&
      appointmentDate.getMonth() === today.getMonth() &&
      appointmentDate.getFullYear() === today.getFullYear()
    );
  };

  const isUpcoming = (date, status) => {
    const today = new Date();
    const appointmentDate = new Date(date);
    return appointmentDate >= today && !['completed', 'cancelled'].includes(status?.toLowerCase());
  };

  const isPast = (date, status) => {
    const today = new Date();
    const appointmentDate = new Date(date);
    return appointmentDate < today || ['completed', 'cancelled'].includes(status?.toLowerCase());
  };

  const isThisWeek = (date) => {
    const today = new Date();
    const appointmentDate = new Date(date);
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    const weekEnd = new Date(today.setDate(today.getDate() - today.getDay() + 6));
    return appointmentDate >= weekStart && appointmentDate <= weekEnd;
  };

  // Filter appointments logic
  const getFilteredAppointments = () => {
    let filtered = [...appointments];

    // First apply status filter
    if (filterType !== 'all') {
      filtered = filtered.filter(appointment => 
        appointment.request_status?.toLowerCase() === filterType ||
        appointment.appointment_status?.toLowerCase() === filterType
      );
    }

    // Then apply date filter
    switch (dateFilter) {
      case 'today':
        filtered = filtered.filter(appointment => isToday(appointment.date));
        break;
      case 'upcoming':
        filtered = filtered.filter(appointment => 
          isUpcoming(appointment.date, appointment.appointment_status)
        );
        break;
      case 'past':
        filtered = filtered.filter(appointment => 
          isPast(appointment.date, appointment.appointment_status)
        );
        break;
      case 'thisWeek':
        filtered = filtered.filter(appointment => isThisWeek(appointment.date));
        break;
      default:
        break;
    }

    // Finally apply search term
    if (searchTerm) {
      filtered = filtered.filter(appointment =>
        appointment.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appointment.service_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appointment.contact_number?.includes(searchTerm)
      );
    }

    return filtered;
  };

  const filteredAppointments = getFilteredAppointments();

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'declined':
        return 'bg-red-100 text-red-800';
      case 'ongoing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-200 text-green-900';
      case 'null':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRequestStatusBadgeClass = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'declined':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila' }).format(new Date(dateString));
  };

  const openStatusModal = (appointment) => {
    setSelectedAppointment(appointment);
    setShowStatusModal(true);
  };

  const openFollowUpModal = (appointment) => {
    setSelectedAppointment(appointment);
    setFollowUpDate('');
    setFollowUpTime('');
    setFollowUpService('');
    setShowFollowUpModal(true);
  };

  const submitFollowUp = async () => {
    if (!selectedAppointment || !followUpDate || !followUpTime) return;

    try {
      await axios.post('/api/doctors/scheduleFollowUp', {
        appointmentId: selectedAppointment.id,
        date: followUpDate,
        time_slot: followUpTime,
        service_type: followUpService || selectedAppointment.service_type
      }, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      setShowFollowUpModal(false);
      setSelectedAppointment(null);
      fetchAppointments();
    } catch (error) {
      console.error('Error scheduling follow-up:', error);
      alert(error.response?.data?.error || 'Failed to schedule follow-up');
    }
  };

  const handleCancelConfirm = async () => {
    if (!selectedAppointment) return;

    try {
      // Store undo data before cancellation
      setUndoData({
        appointmentId: selectedAppointment.id,
        previousStatus: selectedAppointment.appointment_status,
        newStatus: 'cancelled',
        patientName: selectedAppointment.patient_name
      });

      await axios.put('/api/doctors/updateAppointmentStatus', {
        id: selectedAppointment.id,
        status: 'cancelled',
        cancel_reason: cancelReason,
        cancel_note: cancelNote
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      setShowCancelModal(false);
      setSelectedAppointment(null);
      setCancelReason('');
      setCancelNote('');
      fetchAppointments();
      setShowUndo(true);
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      alert(error.response?.data?.error || 'Failed to cancel appointment');
    }
  };

  // Handle medical notes submission and appointment completion
  const handleMedicalNotesSubmit = async () => {
    if (!selectedAppointment) return;

    try {
      // Submit medical notes only if there are any
      if (medicalNotes.doctor_notes.trim() || 
          medicalNotes.diagnosis.trim() || 
          medicalNotes.treatment_given.trim() ||
          medicalNotes.recommendations.trim() ||
          medicalNotes.next_appointment_suggestion.trim() ||
          Object.values(medicalNotes.vital_signs).some(value => value.trim())) {
        
        await axios.post('/api/doctors/medical-notes', {
          booking_id: selectedAppointment.id,
          patient_id: selectedAppointment.patient_id,
          doctor_notes: medicalNotes.doctor_notes || 'No notes provided',
          diagnosis: medicalNotes.diagnosis,
          treatment_given: medicalNotes.treatment_given,
          recommendations: medicalNotes.recommendations,
          next_appointment_suggestion: medicalNotes.next_appointment_suggestion,
          vital_signs: medicalNotes.vital_signs
        }, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
      }

      // Then update appointment status to completed
      const currentAppointment = appointments.find(apt => apt.id === selectedAppointment.id);
      const previousStatus = currentAppointment.appointment_status;

      // Store undo data
      setUndoData({
        appointmentId: selectedAppointment.id,
        previousStatus: previousStatus,
        newStatus: 'completed',
        patientName: selectedAppointment.patient_name
      });

      await axios.put('/api/doctors/updateAppointmentStatus', {
        id: selectedAppointment.id,
        status: 'completed'
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      // Update UI
      setAppointments(prev => prev.map(apt => 
        apt.id === selectedAppointment.id 
          ? { ...apt, appointment_status: 'completed' }
          : apt
      ));

      // Show success and undo option
      setShowUndo(true);
      
      // Close modal and reset form
      setShowMedicalNotesModal(false);
      resetMedicalNotesForm();
      setSelectedAppointment(null);

      alert(medicalNotes.doctor_notes.trim() || 
            Object.values(medicalNotes).some(v => typeof v === 'string' ? v.trim() : Object.values(v).some(val => val.trim())) 
            ? 'Appointment completed and medical notes saved successfully!' 
            : 'Appointment completed successfully!');
    } catch (error) {
      console.error('Error completing appointment:', error);
      alert('Error completing appointment. Please try again.');
    }
  };

  // Handle skipping medical notes and just completing appointment
  const handleSkipMedicalNotes = async () => {
    if (!selectedAppointment) return;

    try {
      // Store undo data
      const currentAppointment = appointments.find(apt => apt.id === selectedAppointment.id);
      const previousStatus = currentAppointment.appointment_status;

      setUndoData({
        appointmentId: selectedAppointment.id,
        previousStatus: previousStatus,
        newStatus: 'completed',
        patientName: selectedAppointment.patient_name
      });

      // Update appointment status to completed without medical notes
      await axios.put('/api/doctors/updateAppointmentStatus', {
        id: selectedAppointment.id,
        status: 'completed'
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      // Update UI
      setAppointments(prev => prev.map(apt => 
        apt.id === selectedAppointment.id 
          ? { ...apt, appointment_status: 'completed' }
          : apt
      ));

      // Show success and undo option
      setShowUndo(true);
      
      // Close modal and reset form
      setShowMedicalNotesModal(false);
      resetMedicalNotesForm();
      setSelectedAppointment(null);

      alert('Appointment completed successfully! You can add medical notes later if needed.');
    } catch (error) {
      console.error('Error completing appointment:', error);
      alert('Error completing appointment. Please try again.');
    }
  };

  const resetMedicalNotesForm = () => {
    setMedicalNotes({
      doctor_notes: '',
      diagnosis: '',
      treatment_given: '',
      recommendations: '',
      next_appointment_suggestion: '',
      vital_signs: {
        blood_pressure: '',
        heart_rate: '',
        temperature: '',
        weight: '',
        height: ''
      }
    });
  };

  const handleMedicalNotesChange = (field, value) => {
    if (field.includes('.')) {
      // Handle nested fields like vital_signs.blood_pressure
      const [parent, child] = field.split('.');
      setMedicalNotes(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setMedicalNotes(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  // Load existing medical notes for completed appointments
  const loadExistingMedicalNotes = async (bookingId) => {
    try {
      const response = await axios.get(`/api/doctors/medical-notes/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const notes = response.data;
      setMedicalNotes({
        doctor_notes: notes.doctor_notes || '',
        diagnosis: notes.diagnosis || '',
        treatment_given: notes.treatment_given || '',
        recommendations: notes.recommendations || '',
        next_appointment_suggestion: notes.next_appointment_suggestion || '',
        vital_signs: notes.vital_signs || {
          blood_pressure: '',
          heart_rate: '',
          temperature: '',
          weight: '',
          height: ''
        }
      });
    } catch (error) {
      console.error('Error loading medical notes:', error);
      // If no medical notes exist, keep the form empty
      resetMedicalNotesForm();
    }
  };

  const handleDownloadMedicalRecord = async (appointmentId, patientName) => {
    try {
      const response = await axios.get(`/api/doctors/medical-record/${appointmentId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data) {
        const medicalRecord = response.data;
        
        // Create patient info from the medical record data
        const patientData = {
          name: medicalRecord.patient_name || patientName,
          email: 'N/A',
          phone: 'N/A', 
          age: 'N/A',
          gender: 'N/A',
          address: 'N/A'
        };
        
        // Generate PDF
        const html = generateSingleMedicalRecordHTML(patientData, medicalRecord);
        const recordDate = new Date(medicalRecord.appointment_date).toISOString().split('T')[0];
        downloadHTMLAsPDF(html, `Medical_Record_${patientName.replace(/\s+/g, '_')}_${recordDate}`);
      }
    } catch (error) {
      console.error('Error fetching medical records:', error);
      if (error.response?.status === 404) {
        alert('No medical records found for this appointment. Medical records are only available after you complete the appointment and add medical notes.');
      } else {
        alert('Error downloading medical records. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading appointments...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Appointments</h1>
        <p className="text-gray-600 mt-1">
          Manage your appointments and update their status
        </p>
      </div>

      {/* Undo Notification */}
      {showUndo && undoData && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="text-blue-800">
              <strong>{undoData.patientName}'s</strong> appointment status changed to{' '}
              <strong>{undoData.newStatus === 'null' ? 'Not Started' : undoData.newStatus}</strong>
            </div>
          </div>
          <button
            onClick={handleUndo}
            className="ml-4 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 flex items-center"
          >
            <FaUndo className="mr-1" />
            Undo
          </button>
        </div>
      )}

      {/* Filters and Search Section */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          {/* Search Bar */}
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search by patient name, service, or contact..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>

          {/* Results Count */}
          <div className="text-sm text-gray-600">
            Showing {filteredAppointments.length} of {appointments.length} appointments
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-4">
          {/* Date Filters */}
          <div className="flex rounded-lg shadow-sm">
            <button
              onClick={() => setDateFilter('all')}
              className={`px-4 py-2 text-sm font-medium rounded-l-lg border
                ${dateFilter === 'all'
                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              <FaCalendarAlt className="inline mr-2" />
              All Dates
            </button>
            <button
              onClick={() => setDateFilter('today')}
              className={`px-4 py-2 text-sm font-medium border-t border-b
                ${dateFilter === 'today'
                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              Today
            </button>
            <button
              onClick={() => setDateFilter('thisWeek')}
              className={`px-4 py-2 text-sm font-medium border-t border-b
                ${dateFilter === 'thisWeek'
                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              This Week
            </button>
            <button
              onClick={() => setDateFilter('upcoming')}
              className={`px-4 py-2 text-sm font-medium border-t border-b
                ${dateFilter === 'upcoming'
                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setDateFilter('past')}
              className={`px-4 py-2 text-sm font-medium rounded-r-lg border
                ${dateFilter === 'past'
                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              Past
            </button>
          </div>

          {/* Status Filters */}
          <div className="flex rounded-lg shadow-sm">
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2 text-sm font-medium rounded-l-lg border
                ${filterType === 'all'
                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              <FaFilter className="inline mr-2" />
              All Status
            </button>
            <button
              onClick={() => setFilterType('pending')}
              className={`px-4 py-2 text-sm font-medium border-t border-b
                ${filterType === 'pending'
                  ? 'bg-yellow-50 text-yellow-600 border-yellow-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilterType('confirmed')}
              className={`px-4 py-2 text-sm font-medium border-t border-b
                ${filterType === 'confirmed'
                  ? 'bg-green-50 text-green-600 border-green-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              Confirmed
            </button>
            <button
              onClick={() => setFilterType('ongoing')}
              className={`px-4 py-2 text-sm font-medium border-t border-b
                ${filterType === 'ongoing'
                  ? 'bg-orange-50 text-orange-600 border-orange-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              Ongoing
            </button>
            <button
              onClick={() => setFilterType('completed')}
              className={`px-4 py-2 text-sm font-medium rounded-r-lg border
                ${filterType === 'completed'
                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
            >
              Completed
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Request Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Appointment Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                    {appointments.length === 0 ? 'No appointments found' : 'No appointments match your filters'}
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {appointment.patient_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(appointment.date)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {appointment.time_slot}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {appointment.service_type}
                      </div>
                      {/* Feedback for completed */}
                      {String(appointment.appointment_status || '').toLowerCase() === 'completed' && appointment.feedback_rating && (
                        <div className="text-xs text-gray-600 mt-1" title={appointment.feedback_comment || ''}>
                          ★ {appointment.feedback_rating}/5 {appointment.feedback_comment ? `— ${appointment.feedback_comment.substring(0,40)}${appointment.feedback_comment.length>40?'…':''}` : ''}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {appointment.contact_number}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRequestStatusBadgeClass(appointment.request_status)}`}>
                        {appointment.request_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(appointment.appointment_status)}`}>
                          {appointment.appointment_status === 'null' ? 'Not Started' : appointment.appointment_status}
                        </span>
                        {/* Cancellation details button */}
                        {String(appointment.appointment_status || '').toLowerCase() === 'cancelled' && (appointment.cancel_reason || appointment.cancel_note) && (
                          <button
                            onClick={() => {
                              setSelectedAppointmentDetails(appointment);
                              setShowDetailsModal(true);
                            }}
                            className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                            title="View cancellation details"
                          >
                            View Details
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {appointment.request_status === 'confirmed' && (
                        <div className="flex flex-wrap gap-2">
                          {appointment.appointment_status === 'null' && (
                            <button 
                              onClick={() => handleAppointmentStatus(appointment.id, 'ongoing')}
                              className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                            >
                              Start
                            </button>
                          )}
                          {appointment.appointment_status === 'ongoing' && (
                            <button 
                              onClick={() => handleAppointmentStatus(appointment.id, 'completed')}
                              className="px-3 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                            >
                              Complete
                            </button>
                          )}
                          {(appointment.appointment_status === 'null' || appointment.appointment_status === 'ongoing') && (
                            <button 
                              onClick={() => handleAppointmentStatus(appointment.id, 'cancelled')}
                              className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                            >
                              Cancel
                            </button>
                          )}
                          {appointment.appointment_status === 'completed' && (
                            <>
                              <button
                                onClick={() => openFollowUpModal(appointment)}
                                className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                              >
                                Schedule Follow-up
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedAppointment(appointment);
                                  loadExistingMedicalNotes(appointment.id);
                                  setShowMedicalNotesModal(true);
                                }}
                                className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                              >
                                Add Medical Reports
                              </button>
                              <button
                                onClick={() => handleDownloadMedicalRecord(appointment.id, appointment.patient_name)}
                                className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex items-center gap-1"
                                title="Download Medical Records PDF"
                              >
                                <FaFilePdf /> PDF
                              </button>
                            </>
                          )}
                        </div>
                      )}
                      {appointment.request_status === 'pending' && (
                        <span className="text-yellow-600 text-sm">Waiting for admin approval</span>
                      )}
                      {appointment.appointment_status === 'completed' && (
                        <span className="text-green-600 text-sm">Completed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showFollowUpModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Schedule Follow-up for {selectedAppointment.patient_name}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={followUpDate}
                  min={new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date())}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time Slot</label>
                <select
                  value={followUpTime}
                  onChange={(e) => setFollowUpTime(e.target.value)}
                  className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">Select a time slot</option>
                  {[ '8:00-8:30AM','8:30-9:00AM','9:00-9:30AM','9:30-10:00AM','10:00-10:30AM','10:30-11:00AM','11:00-11:30AM','11:30-12:00PM','12:00-12:30PM','12:30-1:00PM','1:00-1:30PM','1:30-2:00PM','2:00-2:30PM','2:30-3:00PM','3:00-3:30PM','3:30-4:00PM','4:00-4:30PM','4:30-5:00PM' ].map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service (optional)</label>
                <select
                  value={followUpService}
                  onChange={(e) => setFollowUpService(e.target.value)}
                  className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">Same as current ({selectedAppointment.service_type})</option>
                  {services.map((s) => (
                    <option key={s.id || s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={submitFollowUp}
                disabled={!followUpDate || !followUpTime}
                className={`px-4 py-2 rounded-md text-white font-medium ${(!followUpDate || !followUpTime) ? 'bg-gray-300 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
              >
                Save Follow-up
              </button>
              <button
                onClick={() => setShowFollowUpModal(false)}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Modal */}
      {showCancelModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Cancel Appointment for {selectedAppointment.patient_name}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Cancellation</label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">Select a reason</option>
                  <option value="Doctor Unavailable">Doctor Unavailable</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Equipment Issue">Equipment Issue</option>
                  <option value="Patient Request">Patient Request</option>
                  <option value="Scheduling Conflict">Scheduling Conflict</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes (Optional)</label>
                <textarea
                  value={cancelNote}
                  onChange={(e) => setCancelNote(e.target.value)}
                  rows={3}
                  className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Any additional details about the cancellation..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={handleCancelConfirm}
                disabled={!cancelReason}
                className={`px-4 py-2 rounded-md text-white font-medium ${!cancelReason ? 'bg-gray-300 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'}`}
              >
                Confirm Cancellation
              </button>
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelReason('');
                  setCancelNote('');
                }}
                className="px-4 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Details Modal */}
      {showDetailsModal && selectedAppointmentDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Appointment Details
              </h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Appointment Info */}
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Patient</div>
                <div className="font-medium">{selectedAppointmentDetails.patient_name}</div>
                <div className="text-sm text-gray-600 mt-1">
                  {formatDate(selectedAppointmentDetails.date)} at {selectedAppointmentDetails.time_slot}
                </div>
                <div className="text-sm text-gray-600">Service: {selectedAppointmentDetails.service_type}</div>
              </div>

              {/* Cancellation Details */}
              {String(selectedAppointmentDetails.appointment_status || '').toLowerCase() === 'cancelled' && (
                <div className="border-l-4 border-red-400 bg-red-50 p-4">
                  <div className="flex">
                    <div className="ml-3">
                      <h4 className="text-sm font-medium text-red-800 mb-2">Appointment Cancelled</h4>
                      {selectedAppointmentDetails.cancel_reason && (
                        <div className="mb-2">
                          <span className="text-sm font-medium text-red-700">Reason: </span>
                          <span className="text-sm text-red-700">{selectedAppointmentDetails.cancel_reason}</span>
                        </div>
                      )}
                      {selectedAppointmentDetails.cancelled_by && (
                        <div className="mb-2">
                          <span className="text-sm font-medium text-red-700">Cancelled by: </span>
                          <span className="text-sm text-red-700 capitalize">{selectedAppointmentDetails.cancelled_by}</span>
                        </div>
                      )}
                      {selectedAppointmentDetails.cancel_note && (
                        <div className="mb-2">
                          <span className="text-sm font-medium text-red-700">Note: </span>
                          <span className="text-sm text-red-700">{selectedAppointmentDetails.cancel_note}</span>
                        </div>
                      )}
                      {selectedAppointmentDetails.cancelled_at && (
                        <div className="text-xs text-red-600">
                          Cancelled on {new Date(selectedAppointmentDetails.cancelled_at).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Medical Notes Modal */}
      {showMedicalNotesModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {selectedAppointment && selectedAppointment.appointment_status === 'completed' 
                    ? 'Add/Edit Medical Notes' 
                    : 'Complete Appointment & Add Medical Notes'}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Patient: {selectedAppointment.patient_name} | Service: {selectedAppointment.service_type}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowMedicalNotesModal(false);
                  resetMedicalNotesForm();
                }}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Medical Notes */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medical Notes <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={medicalNotes.doctor_notes}
                    onChange={(e) => handleMedicalNotesChange('doctor_notes', e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter consultation notes, observations, and key findings..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Diagnosis</label>
                  <input
                    type="text"
                    value={medicalNotes.diagnosis}
                    onChange={(e) => handleMedicalNotesChange('diagnosis', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Primary diagnosis or condition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Treatment Given</label>
                  <textarea
                    value={medicalNotes.treatment_given}
                    onChange={(e) => handleMedicalNotesChange('treatment_given', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Medications prescribed, procedures performed, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Recommendations</label>
                  <textarea
                    value={medicalNotes.recommendations}
                    onChange={(e) => handleMedicalNotesChange('recommendations', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Follow-up care, lifestyle changes, precautions..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Next Appointment Suggestion</label>
                  <input
                    type="text"
                    value={medicalNotes.next_appointment_suggestion}
                    onChange={(e) => handleMedicalNotesChange('next_appointment_suggestion', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Follow-up in 2 weeks, Monthly check-up"
                  />
                </div>
              </div>

              {/* Right Column - Vital Signs */}
              <div className="space-y-4">
                <h4 className="text-lg font-medium text-gray-900 border-b pb-2">Vital Signs</h4>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Blood Pressure</label>
                  <input
                    type="text"
                    value={medicalNotes.vital_signs.blood_pressure}
                    onChange={(e) => handleMedicalNotesChange('vital_signs.blood_pressure', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 120/80 mmHg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Heart Rate</label>
                  <input
                    type="text"
                    value={medicalNotes.vital_signs.heart_rate}
                    onChange={(e) => handleMedicalNotesChange('vital_signs.heart_rate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 72 bpm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Temperature</label>
                  <input
                    type="text"
                    value={medicalNotes.vital_signs.temperature}
                    onChange={(e) => handleMedicalNotesChange('vital_signs.temperature', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 36.5°C / 97.7°F"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Weight</label>
                  <input
                    type="text"
                    value={medicalNotes.vital_signs.weight}
                    onChange={(e) => handleMedicalNotesChange('vital_signs.weight', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 70 kg / 154 lbs"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Height</label>
                  <input
                    type="text"
                    value={medicalNotes.vital_signs.height}
                    onChange={(e) => handleMedicalNotesChange('vital_signs.height', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 175 cm / 5'9''"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-between">
              <button
                onClick={() => {
                  setShowMedicalNotesModal(false);
                  resetMedicalNotesForm();
                }}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              
              <div className="flex space-x-3">
                {selectedAppointment && selectedAppointment.appointment_status !== 'completed' && (
                  <button
                    onClick={handleSkipMedicalNotes}
                    className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                  >
                    Skip for now & Complete
                  </button>
                )}
                <button
                  onClick={handleMedicalNotesSubmit}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {selectedAppointment && selectedAppointment.appointment_status === 'completed' 
                    ? 'Save Medical Notes' 
                    : 'Complete Appointment & Save Notes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Docappointment;