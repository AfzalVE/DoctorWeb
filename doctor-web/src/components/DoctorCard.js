import React from 'react';
import { Link } from 'react-router-dom';

const fallback = 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=700&q=80';

export default function DoctorCard({ doctor }) {
  const services = doctor.Services || [];
  return (
    <article className="card doctor-card animate-fade-in">
      <div className="doctor-photo">
        <img src={doctor.profilePhoto || fallback} alt={doctor.name} />
        <span className={`status-dot ${doctor.isOnline ? 'online' : ''}`} />
      </div>
      <div className="card-body">
        <div className="pill-row"><span className={`pill ${doctor.isOnline ? 'green' : ''}`}>{doctor.isOnline ? 'Online now' : 'Offline'}</span><span className="pill">{doctor.rating || 0} rating</span></div>
        <h3>{doctor.name}</h3>
        <p className="muted">{doctor.specialization || 'General physician'} · {doctor.experience || 0}+ years</p>
        <div className="pill-row">{services.slice(0, 3).map(service => <span className="pill" key={service.id}>{service.title}</span>)}</div>
        <p className="price">INR {doctor.consultationFee || 500} consultation</p>
        <Link to={`/doctor/${doctor.id}`} className="btn-primary btn-full">View Profile</Link>
      </div>
    </article>
  );
}
