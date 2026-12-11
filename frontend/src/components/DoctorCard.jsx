import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, GraduationCap, Briefcase } from 'lucide-react';
import { fmtFee } from '../api';

export function DoctorPhoto({ doctor, size = 72 }) {
  const [failed, setFailed] = useState(false);
  const initials = doctor.name.replace('Dr. ', '').split(' ').map((w) => w[0]).slice(0, 2).join('');
  if (!doctor.photoUrl || failed)
    return <div className="avatar" style={{ width: size, height: size, fontSize: size / 3 }}>{initials}</div>;
  return <img className="avatar" style={{ width: size, height: size }} src={doctor.photoUrl} alt={doctor.name} onError={() => setFailed(true)} />;
}

export default function DoctorCard({ doctor }) {
  return (
    <article className="card doctor-card">
      <div className="doctor-head">
        <DoctorPhoto doctor={doctor} />
        <div>
          <h3>{doctor.name}</h3>
          <span className="badge badge-teal">{doctor.specialization}</span>
        </div>
      </div>
      <ul className="doctor-meta">
        <li><GraduationCap size={16} /> {doctor.qualification}</li>
        <li><Briefcase size={16} /> {doctor.experienceYears} years experience</li>
        <li><Building2 size={16} /> {doctor.hospital}</li>
      </ul>
      <div className="doctor-fee">
        <span className="muted">Consultation fee</span>
        <strong>{fmtFee(doctor.consultationFee)}</strong>
      </div>
      <div className="doctor-actions">
        <Link to={`/doctors/${doctor.id}`} className="btn btn-outline btn-sm">View Profile</Link>
        <Link to={`/book/${doctor.id}`} className="btn btn-primary btn-sm">Book Appointment</Link>
      </div>
    </article>
  );
}
