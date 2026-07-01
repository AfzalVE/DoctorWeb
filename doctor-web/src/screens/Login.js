import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import api from '../services/api';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', formData);
      const user = { ...res.data.user, role: res.data.role };
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      navigate(`/${user.role}-dashboard`);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    }
  };

  return <div className="auth-page"><div className="card auth-card animate-fade-in"><h2>Welcome back</h2><p className="muted">Login as doctor or patient to continue your virtual clinic workflow.</p>{error && <p className="error">{error}</p>}<form onSubmit={handleSubmit}><div className="field"><label>Email</label><input type="email" value={formData.email} onChange={e => setFormData({...formData,email:e.target.value})} required /></div><div className="field"><label>Password</label><input type="password" value={formData.password} onChange={e => setFormData({...formData,password:e.target.value})} required /></div><button className="btn-primary btn-full" type="submit">Login</button></form><p className="muted">New here? <Link className="price" to="/patient-register">Patient signup</Link> or <Link className="price" to="/doctor-register">Doctor signup</Link></p></div></div>;
}
