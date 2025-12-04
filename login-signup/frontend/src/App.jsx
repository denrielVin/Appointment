import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import Login from "./pages/login.jsx";  // Login is now the landing page
import Signup from "./pages/signup.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
//User side
import Home from "./pages/userPage/home.jsx";
import Profile from "./pages/userPage/profile.jsx";
import Services from "./pages/userPage/services.jsx";
import Booking from "./pages/userPage/Booking.jsx";
import Myappointment from "./pages/userPage/Myappointment.jsx";
import MedicalHistory from "./pages/userPage/MedicalHistory.jsx";

//Admin side
import AdminLayout from "./components/AdminLayout.jsx";
import Adminappointments from "./pages/adminPage/appointments.jsx";
import Admincalendar from "./pages/adminPage/calendar.jsx";
import Admindoctor from "./pages/adminPage/doctors.jsx";
import Adminpatient from "./pages/adminPage/patients.jsx";
import ServiceAdmin from "./pages/adminPage/ServiceAdmin.jsx";
import Analytics from "./pages/adminPage/Analytics.jsx";

//Doctor side
import DoctorLayout from "./components/DoctorLayout.jsx";
import Dochome from "./pages/doctorPage/dochome.jsx";
import Docappointment from "./pages/doctorPage/docappointment.jsx";
import Docpatients from "./pages/doctorPage/docpatients.jsx";
import Docprofile from "./pages/doctorPage/docprofile.jsx";
import Docservices from "./pages/doctorPage/docservices.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  let user = {};
  try {
    const raw = localStorage.getItem('user');
    user = raw ? JSON.parse(raw) : {};
  } catch (e) {
    // Corrupted value, clear and force login
    localStorage.removeItem('user');
    return <Navigate to="/login" />;
  }
  const path = window.location.pathname;

  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" />;
  }

  // Check role-based access
  if (path.startsWith('/admin') && user.role !== 'admin') {
    return <Navigate to="/home" />;
  }
  if (path.startsWith('/doctor') && user.role !== 'doctor') {
    return <Navigate to="/home" />;
  }
  if (path.startsWith('/home') && !['user', 'doctor', 'admin'].includes(user.role)) {
    return <Navigate to="/login" />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Set Login Page as the Default Landing Page */}
        <Route path="/" element={<Home />} />

        {/* Authentication Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* User Pages - Protected */}
        <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/services" element={<PrivateRoute><Services /></PrivateRoute>} />
        <Route path="/appointment" element={<PrivateRoute><Booking /></PrivateRoute>} />
        <Route path="/myappointment" element={<PrivateRoute><Myappointment /></PrivateRoute>} />
        <Route path="/medical-history" element={<PrivateRoute><MedicalHistory /></PrivateRoute>} />

        {/* Doctor Pages - Protected */}
        <Route path="/doctor/*" element={
          <PrivateRoute>
            <DoctorLayout>
              <Routes>
                <Route path="dashboard" element={<Dochome />} />
                <Route path="appointments" element={<Docappointment />} />
                <Route path="patients" element={<Docpatients />} />
                <Route path="profile" element={<Docprofile />} />
                <Route path="services" element={<Docservices />} />
              </Routes>
            </DoctorLayout>
          </PrivateRoute>
        } />
        
        {/* Admin Pages - Protected */}
        <Route path="/admin/*" element={
          <PrivateRoute>
            <AdminLayout>
              <Routes>
                <Route path="dashboard" element={<Analytics />} />
                <Route path="appointments" element={<Adminappointments />} />
                <Route path="calendar" element={<Admincalendar />} />
                <Route path="doctors" element={<Admindoctor />} />
                <Route path="patients" element={<Adminpatient />} />
                <Route path="services" element={<ServiceAdmin />} />

              </Routes>
            </AdminLayout>
          </PrivateRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
