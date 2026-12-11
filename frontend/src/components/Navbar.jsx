import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Logo />
        <button className="icon-btn nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/doctors" onClick={close}>Find Doctors</NavLink>
          <NavLink to="/about" onClick={close}>About</NavLink>
          <span className="nav-spacer" />
          {!user && (
            <>
              <NavLink to="/login" onClick={close}>Login</NavLink>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={close}>Register</Link>
            </>
          )}
          {user && (
            <>
              <NavLink to={user.role === 'admin' ? '/admin' : '/dashboard'} onClick={close} className="nav-with-icon">
                <LayoutDashboard size={16} /> {user.role === 'admin' ? 'Admin' : 'Dashboard'}
              </NavLink>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}><LogOut size={15} /> Logout</button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
