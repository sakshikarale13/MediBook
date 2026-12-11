import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarClock, ClipboardList, Mail, Phone, Plus, XCircle } from 'lucide-react';
import api, { errMsg, fmtDate, fmtTime, todayStr } from '../api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Alert from '../components/Alert';

function ApptTable({ rows, onCancel, canCancel }) {
  if (!rows.length) return <p className="muted empty-line">Nothing to show here yet.</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>ID</th><th>Doctor</th><th>Date and time</th><th>Status</th>{canCancel && <th />}</tr></thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td data-label="ID"><code>{a.code}</code></td>
              <td data-label="Doctor"><strong>{a.doctorName}</strong><br /><span className="muted small">{a.specialization} · {a.hospital}</span></td>
              <td data-label="When">{fmtDate(a.date)}<br /><span className="muted small">{fmtTime(a.time)}</span></td>
              <td data-label="Status"><StatusBadge status={a.status} /></td>
              {canCancel && (
                <td className="actions">
                  {['pending', 'confirmed'].includes(a.status) && (
                    <button className="btn btn-danger-outline btn-sm" onClick={() => onCancel(a)}><XCircle size={15} /> Cancel</button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () =>
    api.get('/appointments/my')
      .then((r) => setAppts(r.data.appointments))
      .catch((e) => setMsg({ type: 'error', text: errMsg(e) }))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const cancel = async (a) => {
    if (!window.confirm(`Cancel your appointment with ${a.doctorName} on ${fmtDate(a.date)}?`)) return;
    try {
      const { data } = await api.patch(`/appointments/${a.id}/cancel`);
      setMsg({ type: 'success', text: data.message });
      load();
    } catch (e) { setMsg({ type: 'error', text: errMsg(e) }); }
  };

  const today = todayStr();
  const isUpcoming = (a) => a.date >= today && ['pending', 'confirmed'].includes(a.status);
  const upcoming = appts.filter(isUpcoming).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const history = appts.filter((a) => !isUpcoming(a));

  return (
    <div className="container section">
      <div className="dash-head">
        <div>
          <h1>Welcome, {user.fullName.split(' ')[0]}</h1>
          <p className="muted">Manage your appointments and book new visits.</p>
        </div>
        <Link to="/book" className="btn btn-primary"><Plus size={18} /> Book New Appointment</Link>
      </div>
      <Alert type={msg.type}>{msg.text}</Alert>

      <div className="grid grid-3 stat-grid">
        <div className="card stat"><span className="icon-tile"><ClipboardList size={20} /></span><div><strong>{appts.length}</strong><span className="muted">Total appointments</span></div></div>
        <div className="card stat"><span className="icon-tile"><CalendarClock size={20} /></span><div><strong>{upcoming.length}</strong><span className="muted">Upcoming</span></div></div>
        <div className="card stat"><span className="icon-tile"><CalendarCheck size={20} /></span><div><strong>{appts.filter((a) => a.status === 'completed').length}</strong><span className="muted">Completed</span></div></div>
      </div>

      <div className="dash-grid">
        <div>
          <section className="card panel">
            <h2>Upcoming appointments</h2>
            {loading ? <p className="muted">Loading...</p> : <ApptTable rows={upcoming} onCancel={cancel} canCancel />}
          </section>
          <section className="card panel">
            <h2>Appointment history</h2>
            {loading ? <p className="muted">Loading...</p> : <ApptTable rows={history} />}
          </section>
        </div>
        <aside className="card panel profile-card">
          <div className="avatar avatar-lg">{user.fullName[0]}</div>
          <h3>{user.fullName}</h3>
          <span className="badge badge-blue">Patient</span>
          <ul className="doctor-meta">
            <li><Mail size={16} /> {user.email}</li>
            <li><Phone size={16} /> {user.mobile}</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
