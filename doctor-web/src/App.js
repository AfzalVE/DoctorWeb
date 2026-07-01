import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import AuthContext from './context/AuthContext';
import api from './services/api';
import Home from './screens/Home';
import Login from './screens/Login';
import DoctorRegister from './screens/DoctorRegister';
import PatientRegister from './screens/PatientRegister';
import DoctorDashboard from './screens/DoctorDashboard';
import PatientDashboard from './screens/PatientDashboard';
import DoctorProfile from './screens/DoctorProfile';
import BookAppointment from './screens/BookAppointment';
import CaseDetails from './screens/CaseDetails';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const saved = JSON.parse(localStorage.getItem('user') || 'null');
    if (!token) { setLoading(false); return; }
    api.get('/auth/profile')
      .then(res => {
        const next = { ...res.data, role: saved?.role || res.data.role };
        setUser(next);
        localStorage.setItem('user', JSON.stringify(next));
      })
      .catch(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="auth-page"><div className="panel card-body">Loading DoctorMart...</div></div>;

  return <AuthContext.Provider value={{ user, setUser }}><Router><Routes><Route path="/" element={<Home />} /><Route path="/login" element={!user ? <Login /> : <Navigate to={`/${user.role}-dashboard`} />} /><Route path="/doctor-register" element={!user ? <DoctorRegister /> : <Navigate to="/doctor-dashboard" />} /><Route path="/patient-register" element={!user ? <PatientRegister /> : <Navigate to="/patient-dashboard" />} /><Route path="/doctor-dashboard/*" element={user?.role === 'doctor' ? <DoctorDashboard /> : <Navigate to="/login" />} /><Route path="/patient-dashboard/*" element={user?.role === 'patient' ? <PatientDashboard /> : <Navigate to="/login" />} /><Route path="/doctor/:id" element={<DoctorProfile />} /><Route path="/book/:doctorId" element={user?.role === 'patient' ? <BookAppointment /> : <Navigate to="/login" />} /><Route path="/case/:id" element={user ? <CaseDetails /> : <Navigate to="/login" />} /></Routes></Router></AuthContext.Provider>;
}

export default App;
