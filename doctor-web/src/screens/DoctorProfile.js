import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import AvailabilityCalendar from '../components/AvailabilityCalendar';
import ServiceList from '../components/ServiceList';
import api from '../services/api';

const fallback = 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80';
export default function DoctorProfile() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get(`/doctors/${id}`).then(res => setDoctor(res.data)).finally(() => setLoading(false)); }, [id]);
  if (loading) return <div className="page"><Header /><main className="container"><div className="panel card-body">Loading profile...</div></main></div>;
  if (!doctor) return <div className="page"><Header /><main className="container"><div className="panel card-body">Doctor not found.</div></main></div>;
  return <div className="page"><Header /><main className="container profile"><aside className="card card-body"><img className="profile-photo" src={doctor.profilePhoto || fallback} alt={doctor.name} /><div className="pill-row"><span className={`pill ${doctor.isOnline ? 'green' : ''}`}>{doctor.isOnline ? 'Online now' : 'Offline'}</span><span className="pill">{doctor.rating || 0} rating</span></div><h1>{doctor.name}</h1><p className="muted">{doctor.specialization || 'General physician'} · {doctor.experience || 0}+ years</p><p className="price">INR {doctor.consultationFee || 500} consultation</p><Link className="btn-primary btn-full" to={`/book/${doctor.id}`}>Book Appointment</Link></aside><section><div className="panel card-body"><h2>Services</h2><ServiceList services={doctor.Services || []} /></div><div className="panel card-body" style={{marginTop:18}}><h2>Weekly availability</h2><AvailabilityCalendar availabilities={doctor.Availabilities || []} /></div></section></main></div>;
}
