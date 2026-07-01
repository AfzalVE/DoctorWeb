import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import Search from '../components/Search';
import DoctorCard from '../components/DoctorCard';
import api from '../services/api';

export default function Home() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const loadDoctors = (params = {}) => { setLoading(true); api.get('/doctors', { params }).then(res => setDoctors(res.data)).catch(() => setDoctors([])).finally(() => setLoading(false)); };
  useEffect(() => { loadDoctors(); }, []);
  const online = doctors.filter(d => d.isOnline).length;
  return <div className="page"><Header /><main className="container"><section className="hero"><div><div className="pill-row"><span className="pill green">{online} doctors online</span><span className="pill">Instant booking</span><span className="pill">Virtual clinic records</span></div><h1>Find, book, and continue care with trusted doctors.</h1><p>Search doctors by name, specialty, service, day, or online status. Patients can book paid appointments, and doctors can convert accepted bookings into full digital cases with prescriptions, documents, chat, and reports.</p><Search onSearch={loadDoctors} /></div><div className="hero-panel"><div className="hero-card"><strong>Today on DoctorMart</strong><p className="muted">Appointments, prescriptions, recheck visits, shared documents, and case summaries stay together in one care timeline.</p></div></div></section><div className="section-title"><h2>Available doctors</h2><span className="muted">{doctors.length} profiles</span></div>{loading ? <div className="panel card-body">Loading doctors...</div> : doctors.length ? <div className="grid grid-3">{doctors.map(doctor => <DoctorCard key={doctor.id} doctor={doctor} />)}</div> : <div className="panel card-body">No doctors match your search yet.</div>}</main></div>;
}
