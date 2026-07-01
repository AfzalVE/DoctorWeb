import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import api from '../services/api';

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [form, setForm] = useState({ date: '', timeSlot: '', description: '' });
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/doctors/${doctorId}`).then(res => setDoctor(res.data)); }, [doctorId]);
  const slots = (doctor?.Availabilities || []).filter(a => a.isActive !== false);
  const book = async (e) => {
    e.preventDefault(); setError(''); setPaid(true);
    setTimeout(async () => {
      try {
        const res = await api.post('/patients/appointments', { ...form, doctorId, fees: doctor?.consultationFee || 500 });
        navigate('/patient-dashboard', { state: { bookedId: res.data.id } });
      } catch (err) { setPaid(false); setError(err.response?.data?.message || 'Booking failed'); }
    }, 900);
  };
  return <div className="page"><Header /><main className="container profile"><aside className="card card-body"><h1>Book appointment</h1><p className="muted">{doctor ? `Dr. ${doctor.name}` : 'Loading doctor...'}</p><p className="price">INR {doctor?.consultationFee || 500}</p><div className="pill-row">{slots.slice(0,8).map(slot => <span className="pill green" key={slot.id}>{slot.day} {slot.startTime}-{slot.endTime}</span>)}</div></aside><section className="panel card-body">{paid ? <div className="payment-done"><div><div className="checkmark">?</div><h2>Payment done</h2><p className="muted">Creating your appointment and sending confirmations.</p></div></div> : <form onSubmit={book}><div className="form-row"><div className="field"><label>Date</label><input type="date" value={form.date} onChange={e => setForm({...form,date:e.target.value})} required /></div><div className="field"><label>Time slot</label><input placeholder="10:00 - 10:30" value={form.timeSlot} onChange={e => setForm({...form,timeSlot:e.target.value})} required /></div></div><div className="field"><label>Concern / description</label><textarea value={form.description} onChange={e => setForm({...form,description:e.target.value})} placeholder="Describe symptoms or purpose of visit" /></div>{error && <p className="error">{error}</p>}<button className="btn-primary">Pay and Book</button></form>}</section></main></div>;
}
