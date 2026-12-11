import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, CalendarCheck, ShieldCheck, Clock, Wallet, Building2, UserSearch, MousePointerClick, CheckCheck,
  Heart, Brain, Bone, Baby, Sparkles, Stethoscope, Ear, Eye } from 'lucide-react';
import api, { fmtFee } from '../api';
import DoctorCard, { DoctorPhoto } from '../components/DoctorCard';

const SPEC_ICONS = { Cardiology: Heart, Neurology: Brain, Orthopedics: Bone, Pediatrics: Baby, Dermatology: Sparkles, 'General Medicine': Stethoscope, ENT: Ear, Ophthalmology: Eye };

const steps = [
  { icon: UserSearch, title: 'Search', text: 'Find a doctor by name, specialization or hospital.' },
  { icon: CalendarCheck, title: 'Pick a date', text: 'Choose a day that suits you.' },
  { icon: MousePointerClick, title: 'Select a slot', text: 'See open time slots and tap the one you want.' },
  { icon: CheckCheck, title: 'Get confirmation', text: 'Receive a unique appointment ID instantly.' },
];

const reasons = [
  { icon: ShieldCheck, title: 'Verified doctors', text: 'Qualifications and experience are listed for every doctor.' },
  { icon: Clock, title: 'Real-time slots', text: 'Booked and past slots are blocked, so no double bookings.' },
  { icon: Wallet, title: 'Clear fees', text: 'See the consultation fee before you book.' },
  { icon: Building2, title: 'Local hospitals', text: 'Doctors from hospitals close to you, in one place.' },
];

export default function Home() {
  const navigate = useNavigate();
  const [meta, setMeta] = useState({ specializations: [], hospitals: [] });
  const [featured, setFeatured] = useState([]);
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState('');

  useEffect(() => {
    api.get('/meta').then((r) => setMeta(r.data)).catch(() => {});
    api.get('/doctors', { params: { limit: 4 } }).then((r) => setFeatured(r.data.doctors)).catch(() => {});
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (search.trim()) q.set('search', search.trim());
    if (spec) q.set('specialization', spec);
    navigate(`/doctors?${q.toString()}`);
  };

  const spotlight = featured[0];

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>Find the Right Doctor. Book Your Appointment.</h1>
            <p className="hero-sub">Browse doctors at local hospitals, check open time slots and confirm your visit online in under a minute.</p>
            <form className="search-bar" onSubmit={onSearch}>
              <div className="search-field">
                <Search size={18} />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search doctor by name" aria-label="Doctor name" />
              </div>
              <select value={spec} onChange={(e) => setSpec(e.target.value)} aria-label="Specialization">
                <option value="">All specializations</option>
                {meta.specializations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button className="btn btn-primary" type="submit">Search</button>
            </form>
            <div className="hero-actions">
              <Link to="/book" className="btn btn-primary btn-lg"><CalendarCheck size={18} /> Book Appointment</Link>
              <Link to="/doctors" className="btn btn-ghost btn-lg">Browse all doctors</Link>
            </div>
          </div>

          {spotlight && (
            <aside className="hero-card card" aria-label="Sample booking">
              <div className="doctor-head">
                <DoctorPhoto doctor={spotlight} size={64} />
                <div>
                  <h3>{spotlight.name}</h3>
                  <span className="muted small">{spotlight.specialization} · {spotlight.hospital}</span>
                </div>
              </div>
              <p className="small muted hero-slot-label">Available slots</p>
              <div className="slot-row">
                {['09:30 AM', '10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '05:00 PM'].map((t, i) => (
                  <span key={t} className={`slot-chip ${i === 1 ? 'selected' : ''} ${i === 3 ? 'disabled' : ''}`}>{t}</span>
                ))}
              </div>
              <div className="hero-card-foot">
                <span><span className="muted small">Fee</span><br /><strong>{fmtFee(spotlight.consultationFee)}</strong></span>
                <Link to={`/book/${spotlight.id}`} className="btn btn-primary btn-sm">Book now</Link>
              </div>
            </aside>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Featured specializations</h2>
            <Link to="/doctors" className="link">View all doctors</Link>
          </div>
          <div className="grid grid-4">
            {meta.specializations.map((s) => {
              const Icon = SPEC_ICONS[s.name] || Stethoscope;
              return (
                <Link key={s.id} to={`/doctors?specialization=${s.id}`} className="card spec-card">
                  <span className="icon-tile"><Icon size={22} /></span>
                  <h3>{s.name}</h3>
                  <p className="muted small">{s.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <h2>Featured doctors</h2>
            <Link to="/doctors" className="link">See more</Link>
          </div>
          <div className="grid grid-4 grid-doctors">{featured.map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><h2>How it works</h2></div>
          <div className="grid grid-4">
            {steps.map((s, i) => (
              <div className="step" key={s.title}>
                <span className="step-num">{i + 1}</span>
                <h3><s.icon size={18} /> {s.title}</h3>
                <p className="muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-teal">
        <div className="container">
          <div className="section-head"><h2>Why choose MediBook</h2></div>
          <div className="grid grid-4">
            {reasons.map((r) => (
              <div className="reason" key={r.title}>
                <span className="icon-tile icon-tile-white"><r.icon size={22} /></span>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
