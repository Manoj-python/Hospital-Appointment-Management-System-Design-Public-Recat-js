import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import DoctorRegisterForm from './components/DoctorRegisterForm';
import DoctorLoginForm from './components/DoctorLoginForm';
import PatientRegisterForm from './components/PatientRegisterForm';
import PatientLoginForm from './components/PatientLoginForm';
import LoginRoleSelector from './components/LoginRoleSelector';
import RegisterRoleSelector from './components/RegisterRoleSelector';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientDashboard from './pages/PatientDashboard';

import DoctorAvailability from './pages/DoctorAvailability';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Role selection pages */}
        <Route path="/" element={<LoginRoleSelector />} />
        <Route path="/register" element={<RegisterRoleSelector />} />

        {/* Doctor auth */}
        <Route path="/register/doctor" element={<DoctorRegisterForm onSuccess={() => window.location.href = "/login/doctor"} />} />
        <Route path="/login/doctor" element={<DoctorLoginForm onLogin={() => window.location.href = "/doctor/dashboard"} />} />

        {/* Patient auth */}
        <Route path="/register/patient" element={<PatientRegisterForm onSuccess={() => window.location.href = "/login/patient"} />} />
        <Route path="/login/patient" element={<PatientLoginForm onLogin={() => window.location.href = "/patient/dashboard"} />} />

        {/* Dashboards */}
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/patient/dashboard" element={<PatientDashboard />} />
        <Route path="/hospital/:hospitalId/availability" element={<DoctorAvailability />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        
        {/* Fallback route */}

      
      </Routes>
    </Router>
  );
};

export default App;
