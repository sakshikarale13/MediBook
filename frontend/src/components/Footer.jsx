import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p className="footer-text">Find trusted doctors at local hospitals and book your appointment in a few clicks.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/doctors">Find Doctors</Link>
          <Link to="/book">Book Appointment</Link>
          <Link to="/about">About</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/login">Patient Login</Link>
          <Link to="/register">Create Account</Link>
          <Link to="/admin/login">Admin Login</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <span className="footer-line"><Phone size={15} /> 020-5550-0100</span>
          <span className="footer-line"><Mail size={15} /> support@medibook.demo</span>
          <span className="footer-line"><MapPin size={15} /> Pune, Maharashtra</span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} MediBook. College project with demonstration data only.</span>
      </div>
    </footer>
  );
}
