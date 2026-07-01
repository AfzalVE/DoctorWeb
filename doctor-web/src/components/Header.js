import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

export default function Header() {
  const navigate = useNavigate();
  const { user, setUser } = useContext(AuthContext);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container nav">
        <Link to="/" className="brand"><span className="brand-mark">+</span> DoctorMart</Link>
        <nav className="nav-actions">
          {user ? (
            <>
              <span className="muted">Hi, {user.name}</span>
              <Link to={`/${user.role}-dashboard`} className="btn-secondary">Dashboard</Link>
              <button onClick={handleLogout} className="btn-outline">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">Login</Link>
              <Link to="/patient-register" className="btn-primary">Patient Signup</Link>
              <Link to="/doctor-register" className="btn-secondary">Doctor Signup</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
