import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { Building2, CalendarDays, CheckCircle2, Clock, LogIn } from 'lucide-react';
import api, { errMsg, fmtDate, fmtFee, fmtTime, todayStr } from '../api';
import { useAuth } from '../context/AuthContext';
import { DoctorPhoto } from '../components/DoctorCard';
import Alert from '../components/Alert';

export default function BookAppointment() {
  const { doctorId: paramId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(paramId || '');
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState(null);

  useEffect(() => { api.get('/doctors').then((r) => setDoctors(r.data.doctors)).catch((e) => setError(errMsg(e))); }, []);

  // Step 2: load doctor details when a doctor is chosen
  useEffect(() => {
    setDoctor(null); setSlots([]); setTime('');
    if (!doctorId) return;
    api.get(`/doctors/${doctorId}`).then((r) => setDoctor(r.data.doctor)).catch((e) => setError(errMsg(e)));
  }, [doctorId]);

  const loadSlots = () => {
    if (!doctorId || !date) return;
    setSlotsLoading(true);
    api.get(`/doctors/${doctorId}/slots`, { params: { date } })
      .then((r) => setSlots(r.data.slots))
      .catch((e) => { setSlots([]); setError(errMsg(e)); })
      .finally(() => setSlotsLoading(false));
  };
  // Step 3-4: load slots when date changes
  useEffect(() => { setTime(''); setError(''); loadSlots(); /* eslint-disable-next-line */ }, [doctorId, date]);

  const confirm = async () => {
    if (!user) return navigate('/login', { state: { from: location.pathname } });
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/appointments', { doctorId: Number(doctorId), date, time, reason });
      setBooked(data.appointment);
    } catch (e) {
      setError(errMsg(e));
      setTime('');
      loadSlots(); // refresh in case someone else took the slot
    } finally { setBusy(false); }
  };

  // Step 7: confirmation screen
  if (booked) {
    return (
      <div className="container section">
        <div className="card confirm-card">
          <CheckCircle2 size={48} className="confirm-icon" />
          <h1>Appointment booked</h1>
          <p className="muted">Your request is pending confirmation by the hospital.</p>
          <div className="appt-id"><span className="muted small">Appointment ID</span><strong>{booked.code}</strong></div>
          <dl className="summary">
            <div><dt>Doctor</dt><dd>{booked.doctorName}</dd></div>
            <div><dt>Hospital</dt><dd>{booked.hospital}</dd></div>
            <div><dt>Date</dt><dd>{fmtDate(booked.date)}</dd></div>
            <div><dt>Time</dt><dd>{fmtTime(booked.time)}</dd></div>
            <div><dt>Fee</dt><dd>{fmtFee(booked.fee)}</dd></div>
            <div><dt>Status</dt><dd style={{ textTransform: 'capitalize' }}>{booked.status}</dd></div>
          </dl>
          <div className="row-center">
            <Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>
            <button className="btn btn-outline" onClick={() => { setBooked(null); setTime(''); setReason(''); setDate(''); }}>Book another</button>
          </div>
        </div>
      </div>
    );
  }

  const available = slots.filter((s) => s.available);

  return (
    <div className="container section">
      <div className="page-head">
        <h1>Book an appointment</h1>
        <p className="muted">Choose a doctor, a date and a time slot.</p>
      </div>

      {!user && (
        <div className="card login-prompt">
          <LogIn size={20} />
          <span>You need to be logged in to confirm a booking.</span>
          <Link to="/login" state={{ from: location.pathname }} className="btn btn-primary btn-sm">Login</Link>
          <Link to="/register" state={{ from: location.pathname }} className="btn btn-outline btn-sm">Register</Link>
        </div>
      )}
      <Alert>{error}</Alert>

      <div className="book-grid">
        <div className="card book-panel">
          <div className="field">
            <label htmlFor="doctor">1. Select doctor</label>
            <select id="doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">Choose a doctor</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="date">2. Select date</label>
            <input id="date" type="date" min={todayStr()} value={date} disabled={!doctorId} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="field">
            <label>3. Select time slot</label>
            {!date ? <p className="muted small">Pick a date to see available slots.</p>
              : slotsLoading ? <p className="muted small">Loading slots...</p>
              : slots.length === 0 ? <p className="muted small">The doctor is not available on this date. Try another day.</p>
              : (
                <>
                  <div className="slot-row">
                    {slots.map((s) => (
                      <button key={s.time} type="button" disabled={!s.available} onClick={() => setTime(s.time)}
                        className={`slot-chip ${time === s.time ? 'selected' : ''}`} aria-pressed={time === s.time}>
                        {fmtTime(s.time)}
                      </button>
                    ))}
                  </div>
                  <p className="muted small slot-note">{available.length} of {slots.length} slots open. Greyed slots are booked or past.</p>
                </>
              )}
          </div>

          <div className="field">
            <label htmlFor="reason">4. Reason for visit <span className="muted">(optional)</span></label>
            <textarea id="reason" rows={3} maxLength={255} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example: fever for two days" />
          </div>

          <button className="btn btn-primary btn-lg btn-block" disabled={!doctorId || !date || !time || busy} onClick={confirm}>
            {busy ? 'Booking...' : 'Confirm appointment'}
          </button>
        </div>

        <aside className="card book-summary">
          {doctor ? (
            <>
              <div className="doctor-head">
                <DoctorPhoto doctor={doctor} size={72} />
                <div><h3>{doctor.name}</h3><span className="badge badge-teal">{doctor.specialization}</span></div>
              </div>
              <ul className="doctor-meta">
                <li><Building2 size={16} /> {doctor.hospital}, {doctor.city}</li>
                <li><CalendarDays size={16} /> {date ? fmtDate(date) : 'No date selected'}</li>
                <li><Clock size={16} /> {time ? fmtTime(time) : 'No time selected'}</li>
              </ul>
              <div className="doctor-fee"><span className="muted">Consultation fee</span><strong>{fmtFee(doctor.consultationFee)}</strong></div>
              <Link to={`/doctors/${doctor.id}`} className="link small">View full profile</Link>
            </>
          ) : (
            <p className="muted">Doctor details will appear here once you select a doctor.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
