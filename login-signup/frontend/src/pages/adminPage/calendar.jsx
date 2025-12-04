import React, { useState, useEffect } from "react";
import axios from "../../utils/axiosConfig";

function AdminCalendar() {
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [status, setStatus] = useState("");

  const monthDescriptions = {
    January: "Start your year by managing clinic schedules effectively.",
    February: "Plan ahead for the month of hearts and special care services.",
    March: "Organize spring schedules and medical services.",
    April: "Prepare for increased patient visits this spring season.",
    May: "Manage maternal care schedules for Mother's Day month.",
    June: "Summer health care planning and schedule management.",
    July: "Mid-year schedule review and planning.",
    August: "Back-to-school season schedule management.",
    September: "Fall season medical service scheduling.",
    October: "Autumn care and scheduling management.",
    November: "Preparing schedules for the holiday season rush.",
    December: "Year-end schedule management and planning."
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await axios.get("/api/admin/schedules");
      setEvents(response.data);
    } catch (error) {
      console.error("Error fetching schedules:", error);
    }
  };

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

  // Helper function to format date to YYYY-MM-DD in Asia/Manila timezone
  const formatDate = (date) => {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(date);
  };

  const handleDateClick = (date) => {
    const formattedDate = formatDate(date);
    setSelectedDate(formattedDate);
    setShowModal(true);
    setStatus("");
  };

  const handleSave = async () => {
    if (!status) return alert("Please select a status.");

    try {
      await axios.post("/api/admin/add-not-available-slot", {
        date: selectedDate,
        status
      });
      fetchSchedules();
      closeModal();
    } catch (error) {
      console.error("Error adding slot:", error);
    }
  };

  const handleEventClick = async (date) => {
    const formattedClickDate = formatDate(date);
    const event = events.find(event => {
      const eventDate = new Date(event.start);
      const formattedEventDate = formatDate(eventDate);
      return formattedEventDate === formattedClickDate;
    });

    if (event && window.confirm(`Delete "${event.title}"?`)) {
      try {
        await axios.delete(`/api/admin/delete-slot/${event.id}`);
        fetchSchedules();
      } catch (error) {
        console.error("Error deleting slot:", error);
      }
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDate(null);
    setStatus("");
  };

  const renderCalendarDays = () => {
    const days = [];
    
    // Get previous month's days
    const prevMonthDays = firstDayOfMonth;
    const prevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
    let prevMonthStart = prevMonth.getDate() - prevMonthDays + 1;

    // Previous month days
    for (let i = 0; i < prevMonthDays; i++) {
      days.push(
        <td key={`prev-${i}`} className="text-center text-gray-400 p-2">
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

      const isToday = formatDate(new Date()) === formattedCurrentDay;

      days.push(
        <td 
          key={i} 
          className={`relative p-2 text-center h-24 border border-gray-200
            cursor-pointer hover:bg-green-50
            ${isToday ? 'bg-blue-50' : 'bg-white'}`}
          onClick={() => event ? handleEventClick(currentDay) : handleDateClick(currentDay)}
        >
          <span className={`inline-block w-8 h-8 leading-8 ${isToday ? 'bg-blue-500 text-white rounded-full' : ''}`}>
            {i}
          </span>
          {event && (
            <div className={`text-xs absolute bottom-1 left-0 right-0 mx-1 py-1
              ${event.status === 'holiday' ? 'text-yellow-600' : 'text-red-500'}`}>
              {event.status === 'holiday' ? 'Holiday' : 'Not Available'}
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
        <td key={`next-${nextMonthDay}`} className="text-center text-gray-400 p-2">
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
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Schedule Management</h1>
        <p className="text-gray-600 mt-1">
          Manage clinic availability and special dates
        </p>
      </div>

      <div className="flex gap-8">
        {/* Calendar Section */}
        <div className="flex-grow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl">Date</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={handlePrevMonth}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                &lt;
              </button>
              <button 
                onClick={handleToday}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                today
              </button>
              <button 
                onClick={handleNextMonth}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                &gt;
              </button>
            </div>
          </div>

          <div className="mb-4 text-xl font-semibold text-center">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </div>

          <table className="w-full border-separate border-spacing-1">
            <thead>
              <tr>
                {dayNames.map(day => (
                  <th key={day} className="p-2 text-center font-medium">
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

        {/* Month Info Section */}
        <div className="w-80 bg-green-50 p-6 rounded-lg">
          <h2 className="text-3xl font-bold mb-2">Month</h2>
          <div className="text-6xl font-bold mb-6">
            {monthNames[currentDate.getMonth()]}
          </div>
          <p className="text-gray-700 leading-relaxed">
            {monthDescriptions[monthNames[currentDate.getMonth()]]}
          </p>
          <div className="mt-4 text-sm text-gray-600">
            Manage your clinic's schedule efficiently at N.B. Segodine Lying-In Clinic.
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex gap-6">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-red-100 border border-red-300 mr-2"></div>
          <span className="text-sm">Not Available</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-yellow-100 border border-yellow-300 mr-2"></div>
          <span className="text-sm">Holiday</span>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedDate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Set Status for {selectedDate}</h3>
            <div className="space-y-3">
              <button
                className={`w-full py-2 px-4 rounded-md transition-colors ${
                  status === "notavailable"
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
                onClick={() => setStatus("notavailable")}
              >
                Not Available
              </button>
              <button
                className={`w-full py-2 px-4 rounded-md transition-colors ${
                  status === "holiday"
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
                onClick={() => setStatus("holiday")}
              >
                Holiday
              </button>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                onClick={handleSave}
              >
                Save
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                onClick={closeModal}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCalendar;
