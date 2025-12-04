import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import UserLayout from '../../components/UserLayout';
import axios from '../../utils/axiosConfig';
 

const Booking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [contact, setContact] = useState('');
  const [patientName, setPatientName] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [services, setServices] = useState([]);

  const timeSlots = [
    '8:00-8:30AM', '8:30-9:00AM', '9:00-9:30AM', '9:30-10:00AM',
    '10:00-10:30AM', '10:30-11:00AM', '11:00-11:30AM', '11:30-12:00PM',
    '12:00-12:30PM', '12:30-1:00PM', '1:00-1:30PM', '1:30-2:00PM',
    '2:00-2:30PM', '2:30-3:00PM', '3:00-3:30PM', '3:30-4:00PM',
    '4:00-4:30PM', '4:30-5:00PM'
  ];

  const monthDescriptions = {
    January: "Start your pregnancy journey with us! January is an ideal time for early prenatal checkups and pregnancy planning.",
    February: "Show your baby love this month of hearts! Schedule your prenatal vitamins consultation and ultrasound screening.",
    March: "Spring into motherhood! Book your prenatal classes and learn about childbirth preparation.",
    April: "April showers bring May flowers! Time for second-trimester checkups and gender reveal consultations.",
    May: "Celebrate motherhood this May! Special maternal care packages available for expecting mothers.",
    June: "Summer is here! Stay healthy with our prenatal nutrition counseling and hydration guidance.",
    July: "Beat the heat with proper prenatal care! Schedule your regular checkups and monitoring.",
    August: "Back-to-wellness month! Perfect time for prenatal yoga classes and birth plan discussions.",
    September: "New beginnings! Book your third-trimester preparations and baby care workshops.",
    October: "Fall into gentle care! Schedule your prenatal massage and relaxation sessions.",
    November: "Gratitude for new life! Time for final trimester checkups and delivery preparations.",
    December: "End the year with joy! Special holiday care packages for expecting mothers."
  };

  useEffect(() => {
    // Get user info from localStorage when component mounts
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData?.profile?.name) {
      setPatientName(userData.profile.name);
    } else if (userData?.name) {
      setPatientName(userData.name);
    }
    fetchServices();
    fetchEvents();
    const params = new URLSearchParams(location.search);
    const svc = params.get('service');
    const followOf = params.get('follow_up_of_booking_id');
    const due = params.get('follow_up_due_on');
    if (svc) setSelectedService({ name: svc });
    if (due) setSelectedDate(new Date(due));
    if (followOf) window.__followUp = { id: parseInt(followOf,10), due };
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchBookedSlots();
    }
  }, [selectedDate]);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('/api/users/schedules');
      console.log('Fetched events:', response.data); // Debug log
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchBookedSlots = async () => {
    if (!selectedDate) return;
    
    try {
      setIsLoading(true);
      const dateStr = formatDate(selectedDate);
      const response = await axios.get(`/api/users/booked-slots?date=${dateStr}`);
      setBookedSlots(response.data);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching booked slots:', error);
      setIsLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get('/api/users/services');
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const isSlotBooked = (slot) => {
    return bookedSlots.some(bookedSlot => 
      bookedSlot.time_slot === slot && 
      (bookedSlot.status === 'booked' || bookedSlot.status === 'not_available')
    );
  };

  const handleDateClick = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);

    if (date <= today) {
      alert('Cannot book appointments for today or past dates. Please select a future date.');
      return;
    }

    const event = events.find(event => {
      const eventDate = new Date(event.start);
      return eventDate.toDateString() === date.toDateString();
    });

    if (!event) {
      setSelectedDate(date);
      setShowModal(true);
      setSelectedTime('');
    }
  };

  const handleSubmit = async () => {
    if (!selectedTime || !selectedService) {
        alert('Please select a time slot and service.');
        return;
    }

    if (!selectedDate) {
        alert('Please select a date.');
        return;
    }

    setIsLoading(true);

    try {
        const userData = JSON.parse(localStorage.getItem('user'));
        const dateStr = selectedDate.toISOString().split('T')[0];
        const bookingData = {
            service_type: selectedService.name,
            date: dateStr,
            time_slot: selectedTime,
            user_id: userData.id,
            patient_name: userData.profile?.name || userData.name,
            follow_up_of_booking_id: window.__followUp?.id || undefined,
            follow_up_due_on: window.__followUp?.due || undefined
        };

        const response = await axios.post('/api/users/book-appointment', bookingData);

        if (response.status === 200) {
            alert('Appointment booked successfully!');
            closeModal();
            fetchEvents();
            navigate('/myappointment'); // Redirect to appointments page
        }
    } catch (error) {
        console.error('Error submitting booking:', error);
        if (error.response?.status === 400 && error.response?.data?.error === "Please complete your profile first") {
            alert("Please complete your profile before booking an appointment. Redirecting to profile page...");
            navigate('/profile');
        } else {
            const errorMessage = error.response?.data?.error || 'An error occurred while booking the appointment.';
            alert(errorMessage);
        }
    } finally {
        setIsLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDate(null);
    setSelectedTime('');
    setContact('');
    setSelectedService(null);
  };

  // Calendar rendering functions
  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const handlePrevMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(date);
  };

  const renderCalendarDays = () => {
    const days = [];
    const firstDayOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    ).getDay();

    // Previous month days
    const prevMonthDays = firstDayOfMonth;
    const prevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
    let prevMonthStart = prevMonth.getDate() - prevMonthDays + 1;

    for (let i = 0; i < prevMonthDays; i++) {
      days.push(
        <td key={`prev-${i}`} className="text-center text-gray-400 p-1 sm:p-2 text-sm w-[14.28%]">
          {prevMonthStart++}
        </td>
      );
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      const formattedCurrentDay = formatDate(currentDay);
      
      const event = events.find(event => {
        const eventDate = new Date(event.start);
        const formattedEventDate = formatDate(eventDate);
        return formattedEventDate === formattedCurrentDay;
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      currentDay.setHours(0, 0, 0, 0);
      const isPastOrToday = currentDay <= today;
      const isToday = formatDate(new Date()) === formattedCurrentDay;

      days.push(
        <td
          key={i}
          className={`relative p-1 sm:p-2 text-center h-16 sm:h-24 border border-gray-200 w-[14.28%]
            ${event || isPastOrToday ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-green-50'}
            ${isToday ? 'bg-blue-50' : 'bg-white'}`}
          onClick={() => !event && !isPastOrToday && handleDateClick(currentDay)}
        >
          <span className={`inline-block w-6 h-6 sm:w-8 sm:h-8 leading-6 sm:leading-8 text-sm sm:text-base
            ${isToday ? 'bg-blue-500 text-white rounded-full' : ''}`}>
            {i}
          </span>
          {event && (
            <div className={`text-[10px] sm:text-xs absolute bottom-0 left-0 right-0 mx-1 py-0.5 sm:py-1
              ${event.status === 'holiday' ? 'text-yellow-600' : 'text-red-500'}`}>
              {event.status === 'holiday' ? 'Holiday' : 'Not Available'}
            </div>
          )}
          {isPastOrToday && !event && (
            <div className="text-[10px] sm:text-xs absolute bottom-0 left-0 right-0 mx-1 py-0.5 sm:py-1 text-gray-500">
              {isToday ? 'Today' : 'Past'}
            </div>
          )}
        </td>
      );
    }

    // Next month days
    const totalCells = Math.ceil((firstDayOfMonth + daysInMonth) / 7) * 7;
    let nextMonthDay = 1;
    while (days.length < totalCells) {
      days.push(
        <td key={`next-${nextMonthDay}`} className="text-center text-gray-400 p-1 sm:p-2 text-sm w-[14.28%]">
          {nextMonthDay++}
        </td>
      );
    }

    // Split days into weeks
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(<tr key={i}>{days.slice(i, i + 7)}</tr>);
    }

    return weeks;
  };

  return (
    <UserLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-6">Book an Appointment</h1>
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Calendar Section */}
          <div className="flex-grow bg-white rounded-lg shadow-lg p-4 sm:p-6 overflow-x-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-4">
              <h2 className="text-2xl">Select Date</h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handlePrevMonth}
                  className="px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  &lt;
                </button>
                <button 
                  onClick={handleToday}
                  className="px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Today
                </button>
                <button 
                  onClick={handleNextMonth}
                  className="px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  &gt;
                </button>
              </div>
            </div>

            <div className="mb-4 text-xl font-semibold text-center">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </div>

            <div className="min-w-[300px] overflow-x-auto">
              <table className="w-full table-fixed border-separate border-spacing-1">
                <thead>
                  <tr>
                    {dayNames.map(day => (
                      <th key={day} className="p-1 sm:p-2 text-center font-medium text-xs sm:text-sm w-[14.28%]">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {renderCalendarDays()}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap gap-4 sm:gap-6 justify-center sm:justify-start">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-red-100 border border-red-300 mr-2"></div>
                <span className="text-sm">Not Available</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-yellow-100 border border-yellow-300 mr-2"></div>
                <span className="text-sm">Holiday</span>
              </div>
            </div>
          </div>

          {/* Month Info Section */}
          <div className="w-full lg:w-80 bg-green-50 p-6 rounded-lg shadow-md">
            <h2 className="text-3xl font-bold mb-2">Month</h2>
            <div className="text-4xl sm:text-6xl font-bold mb-6">
              {monthNames[currentDate.getMonth()]}
            </div>
            <p className="text-gray-700 leading-relaxed">
              {monthDescriptions[monthNames[currentDate.getMonth()]]}
            </p>
            <div className="mt-4 text-sm text-gray-600">
              Book your appointment today for personalized maternal care at N.B. Segodine Lying-In Clinic.
            </div>
          </div>
        </div>

        {/* Booking Modal */}
        {showModal && selectedDate && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl font-bold mb-4">Book Appointment</h2>
              <p className="text-lg mb-6">
                <strong>Date:</strong> {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>

              {/* Service Selection (dropdown, no search) */}
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Select Service:
                </label>
                <select
                  value={selectedService ? selectedService.name : ''}
                  onChange={(e) => {
                    const service = services.find((s) => s.name === e.target.value) || null;
                    setSelectedService(service);
                  }}
                  className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                >
                  <option value="">Select a service</option>
                  {services.map((service) => (
                    <option key={service.id || service.name} value={service.name}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Available Time Slots:
                </label>
                {isLoading ? (
                  <div className="text-center py-2 text-gray-500">Loading available time slots...</div>
                ) : (
                  <select
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                  >
                    <option value="">Select a time slot</option>
                    {timeSlots.filter(slot => !isSlotBooked(slot)).map((slot, idx) => (
                      <option key={idx} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {selectedService && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900">Selected Service Details</h4>
                  <div className="mt-2 text-sm text-gray-600">
                    <p><strong>Service:</strong> {selectedService.name}</p>
                    <p><strong>Duration:</strong> {selectedService.duration}</p>
                    <p><strong>Price:</strong> ₱{selectedService.price}</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  onClick={handleSubmit}
                  disabled={!selectedTime || !selectedService}
                  className={`px-4 py-2 rounded-md text-white font-medium
                    ${(!selectedTime || !selectedService)
                      ? 'bg-gray-300 cursor-not-allowed'
                      : 'bg-green-500 hover:bg-green-600'
                    }
                  `}
                >
                  Book Appointment
                </button>
                <button
                  onClick={async ()=>{
                    try{
                      await axios.post('/api/users/waitlist', {
                        service_type: selectedService?.name || 'General Checkup',
                        preferred_date: (selectedDate || new Date()).toISOString().slice(0,10),
                        time_window: 'any'
                      });
                      alert('Added to waitlist. We will notify you when a slot opens.');
                    }catch(e){
                      alert(e.response?.data?.error || 'Failed to join waitlist');
                    }
                  }}
                  className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600"
                >
                  Join Waitlist
                </button>
                <button
                  onClick={closeModal}
                  className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default Booking;
