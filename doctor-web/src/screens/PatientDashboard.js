import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import api from '../services/api';

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [cases, setCases] = useState([]);
  const [tab, setTab] = useState('appointments');
  useEffect(() => { api.get('/patients/appointments').then(res => setAppointments(res.data)); api.get('/cases').then(res => setCases(res.data)); }, []);
  const stats = { pending: appointments.filter(a => a.status === 'pending').length, ongoing: cases.filter(c => c.status === 'active').length, completed: cases.filter(c => c.status === 'completed').length, total: appointments.length };
  return <div className="page"><Header /><main className="container dashboard"><aside className="card sidebar"><button className={tab==='appointments'?'btn-primary':'btn-outline'} onClick={()=>setTab('appointments')}>Appointments</button><button className={tab==='cases'?'btn-primary':'btn-outline'} onClick={()=>setTab('cases')}>Cases</button><Link className="btn-secondary" to="/">Find Doctors</Link></aside><section><div className="stats">{Object.entries(stats).map(([k,v])=><div className="stat" key={k}><strong>{v}</strong><span className="muted">{k}</span></div>)}</div>{tab==='appointments' && <div className="grid">{appointments.map(a=><div className="appointment-item" key={a.id}><strong>Dr. {a.Doctor?.name}</strong><p className="muted">{a.date} · {a.timeSlot} · {a.description}</p><div className="pill-row"><span className="pill amber">{a.status}</span><span className="pill green">{a.paymentStatus}</span></div>{a.Case && <Link className="btn-primary" to={`/case/${a.Case.id}`}>Open Case</Link>}</div>)}</div>}{tab==='cases' && <div className="grid">{cases.map(c=><Link className="appointment-item" to={`/case/${c.id}`} key={c.id}><strong>Dr. {c.Doctor?.name}</strong><p className="muted">Case #{c.id} · {c.status}</p><div className="pill-row"><span className="pill">{c.Prescriptions?.length || 0} prescriptions</span><span className="pill">{c.Documents?.length || 0} documents</span></div></Link>)}</div>}</section></main></div>;
}
