import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import api from '../services/api';

export default function DoctorRegister() {
  const [formData, setFormData] = useState({ name: '', email: '', mobile: '', password: '' });
  const [error, setError] = useState('');
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const handleSubmit = async (e) => { e.preventDefault(); setError(''); try { const res = await api.post('/auth/register/doctor', formData); const user = { ...res.data.doctor, role: 'doctor' }; localStorage.setItem('token', res.data.token); localStorage.setItem('user', JSON.stringify(user)); setUser(user); navigate('/doctor-dashboard'); } catch (err) { setError(err.response?.data?.message || 'Registration failed'); } };
  return <div className="auth-page"><div className="card auth-card animate-fade-in"><h2>Doctor registration</h2><p className="muted">Create your account, then complete services and availability from the dashboard.</p>{error && <p className="error">{error}</p>}<form onSubmit={handleSubmit}>{[['name','Full name','text'],['email','Email','email'],['mobile','Mobile number','tel'],['password','Password','password']].map(([key,label,type]) => <div className="field" key={key}><label>{label}</label><input type={type} value={formData[key]} onChange={e => setFormData({...formData,[key]:e.target.value})} required /></div>)}<button className="btn-primary btn-full">Register Doctor</button></form><p className="muted">Already registered? <Link className="price" to="/login">Login</Link></p></div></div>;
}
