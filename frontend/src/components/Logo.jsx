import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';

export default function Logo({ light }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="MediBook home">
      <span className="logo-mark"><Plus size={18} strokeWidth={3} /></span>
      MediBook
    </Link>
  );
}
