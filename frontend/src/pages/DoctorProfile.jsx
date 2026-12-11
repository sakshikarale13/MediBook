import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Building2, GraduationCap, Briefcase, MapPin, ArrowLeft } from 'lucide-react';
import api, { errMsg, fmtFee, fmtTime } from '../api';
import { DoctorPhoto } from '../components/DoctorCard';
import Alert from '../components/Alert';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function DoctorProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/doctors/${id}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <div className="container section"><Alert>{error}</Alert><Link to="/doctors" className="link">Back to doctors</Link></div>;
  if (!data) return <div className="container section muted">Loading...</div>;
  const { doctor: d, availability } = data;

  return (
    <div className="container section">
      <Link to="/doctors" className="link back"><ArrowLeft size={16} /> All doctors</Link>
      <div className="profile-grid">
        <div className="card profile-main">
          <div className="doctor-head">
            <DoctorPhoto doctor={d} size={104} />
            <div>
              <h1>{d.name}</h1>
              <span className="badge badge-teal">{d.specialization}</span>
            </div>
          </div>
          <ul className="doctor-meta big">
            <li><GraduationCap size={18} /> {d.qualification}</li>
            <li><Briefcase size={18} /> {d.experienceYears} years experience</li>
            <li><Building2 size={18} /> {d.hospital}</li>
            <li><MapPin size={18} /> {d.city}</li>
          </ul>
          <h3>About</h3>
          <p className="muted">{d.bio || 'No profile summary available yet.'}</p>
        </div>
        <aside className="card profile-side">
          <div className="doctor-fee"><span className="muted">Consultation fee</span><strong>{fmtFee(d.consultationFee)}</strong></div>
          <Link to={`/book/${d.id}`} className="btn btn-primary btn-block">Book Appointment</Link>
          <h4>Weekly availability</h4>
          <ul className="schedule">
            {availability.map((a) => (
              <li key={a.day}><span>{DAYS[a.day]}</span><span>{fmtTime(a.startTime)} - {fmtTime(a.endTime)}</span></li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
