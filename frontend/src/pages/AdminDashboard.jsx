import { useEffect, useState, useCallback } from 'react';
import { BarChart3, Stethoscope, Users, CalendarRange, Plus, Pencil, Ban, RotateCcw, Check, X } from 'lucide-react';
import api, { errMsg, fieldErrors, fmtDate, fmtTime, fmtFee } from '../api';
import StatusBadge from '../components/StatusBadge';
import Alert from '../components/Alert';

const EMPTY = { name: '', specializationId: '', hospitalId: '', qualification: '', experienceYears: '', consultationFee: '', photoUrl: '', bio: '', isActive: true };

/* ---------- Overview ---------- */
function Overview({ stats }) {
  if (!stats) return <p className="muted">Loading...</p>;
  const a = stats.analytics;
  const max = a.available ? Math.max(1, ...a.doctor_wise.map((d) => d.total)) : 1;
  return (
    <>
      <div className="grid grid-3 stat-grid">
        <div className="card stat"><span className="icon-tile"><Stethoscope size={20} /></span><div><strong>{stats.totalDoctors}</strong><span className="muted">Active doctors</span></div></div>
        <div className="card stat"><span className="icon-tile"><Users size={20} /></span><div><strong>{stats.totalPatients}</strong><span className="muted">Patients</span></div></div>
        <div className="card stat"><span className="icon-tile"><CalendarRange size={20} /></span><div><strong>{stats.totalAppointments}</strong><span className="muted">Appointments</span></div></div>
      </div>
      <section className="card panel">
        <h2>Appointment analytics</h2>
        <p className="muted small">Calculated by the Python FastAPI service.</p>
        {!a.available ? <Alert>{a.message}</Alert> : (
          <>
            <div className="grid grid-4 mini-stats">
              <div><strong>{a.total_appointments}</strong><span className="muted">Total</span></div>
              <div><strong>{a.confirmed}</strong><span className="muted">Confirmed</span></div>
              <div><strong>{a.pending}</strong><span className="muted">Pending</span></div>
              <div><strong>{a.cancelled}</strong><span className="muted">Cancelled</span></div>
            </div>
            <h3>Appointments per doctor</h3>
            <ul className="bars">
              {a.doctor_wise.map((d) => (
                <li key={d.doctor_id}>
                  <span className="bar-label">{d.doctor_name}<span className="muted small"> {d.specialization}</span></span>
                  <span className="bar-track"><span className="bar-fill" style={{ width: `${(d.total / max) * 100}%` }} /></span>
                  <strong>{d.total}</strong>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}

/* ---------- Doctors ---------- */
function DoctorModal({ initial, meta, onClose, onSaved }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const editing = Boolean(initial.id);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setErrors({});
    try {
      if (editing) await api.put(`/admin/doctors/${initial.id}`, form);
      else await api.post('/admin/doctors', form);
      onSaved(editing ? 'Doctor updated.' : 'Doctor added.');
    } catch (err) { setErrors(fieldErrors(err)); setError(errMsg(err)); } finally { setBusy(false); }
  };

  const F = ({ k, label, type = 'text', ...rest }) => (
    <div className={`field ${errors[k] ? 'has-error' : ''}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      <input id={`f-${k}`} type={type} value={form[k] ?? ''} onChange={set(k)} {...rest} />
      {errors[k] && <span className="field-error">{errors[k]}</span>}
    </div>
  );

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal card" onSubmit={submit} noValidate>
        <div className="modal-head"><h2>{editing ? 'Edit doctor' : 'Add doctor'}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button></div>
        <Alert>{error}</Alert>
        <div className="form-grid">
          {F({ k: 'name', label: 'Full name', placeholder: 'Dr. Full Name' })}
          {F({ k: 'qualification', label: 'Qualification', placeholder: 'MBBS, MD' })}
          <div className={`field ${errors.specializationId ? 'has-error' : ''}`}>
            <label htmlFor="f-spec">Specialization</label>
            <select id="f-spec" value={form.specializationId} onChange={set('specializationId')}>
              <option value="">Select</option>{meta.specializations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {errors.specializationId && <span className="field-error">{errors.specializationId}</span>}
          </div>
          <div className={`field ${errors.hospitalId ? 'has-error' : ''}`}>
            <label htmlFor="f-hosp">Hospital</label>
            <select id="f-hosp" value={form.hospitalId} onChange={set('hospitalId')}>
              <option value="">Select</option>{meta.hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>
            {errors.hospitalId && <span className="field-error">{errors.hospitalId}</span>}
          </div>
          {F({ k: 'experienceYears', label: 'Experience (years)', type: 'number', min: 0 })}
          {F({ k: 'consultationFee', label: 'Consultation fee (₹)', type: 'number', min: 0 })}
        </div>
        {F({ k: 'photoUrl', label: 'Photo URL (optional)', placeholder: 'https://...' })}
        <div className="field">
          <label htmlFor="f-bio">Short bio (optional)</label>
          <textarea id="f-bio" rows={3} value={form.bio ?? ''} onChange={set('bio')} />
        </div>
        {editing && <label className="check"><input type="checkbox" checked={!!form.isActive} onChange={set('isActive')} /> Doctor is active and visible to patients</label>}
        <div className="modal-foot">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Add doctor'}</button>
        </div>
      </form>
    </div>
  );
}

function Doctors({ meta, notify }) {
  const [doctors, setDoctors] = useState([]);
  const [modal, setModal] = useState(null);
  const load = useCallback(() => api.get('/admin/doctors').then((r) => setDoctors(r.data.doctors)).catch((e) => notify('error', errMsg(e))), [notify]);
  useEffect(() => { load(); }, [load]);

  const toggle = async (d) => {
    try {
      if (d.isActive) {
        if (!window.confirm(`Deactivate ${d.name}? Patients will no longer see this doctor. Appointment records are kept.`)) return;
        await api.delete(`/admin/doctors/${d.id}`);
        notify('success', 'Doctor deactivated.');
      } else {
        await api.put(`/admin/doctors/${d.id}`, { ...d, isActive: true });
        notify('success', 'Doctor reactivated.');
      }
      load();
    } catch (e) { notify('error', errMsg(e)); }
  };

  return (
    <section className="card panel">
      <div className="panel-head">
        <h2>Doctors</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setModal({ ...EMPTY })}><Plus size={16} /> Add doctor</button>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Doctor</th><th>Hospital</th><th>Experience</th><th>Fee</th><th>Status</th><th /></tr></thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.id} className={d.isActive ? '' : 'row-muted'}>
                <td data-label="Doctor"><strong>{d.name}</strong><br /><span className="muted small">{d.specialization}</span></td>
                <td data-label="Hospital">{d.hospital}</td>
                <td data-label="Experience">{d.experienceYears} yrs</td>
                <td data-label="Fee">{fmtFee(d.consultationFee)}</td>
                <td data-label="Status"><span className={`status ${d.isActive ? 'status-confirmed' : 'status-cancelled'}`}>{d.isActive ? 'active' : 'inactive'}</span></td>
                <td className="actions">
                  <button className="btn btn-outline btn-sm" onClick={() => setModal({ ...EMPTY, ...d, photoUrl: d.photoUrl || '', bio: d.bio || '', isActive: !!d.isActive })}><Pencil size={14} /> Edit</button>
                  <button className={`btn btn-sm ${d.isActive ? 'btn-danger-outline' : 'btn-outline'}`} onClick={() => toggle(d)}>
                    {d.isActive ? <><Ban size={14} /> Deactivate</> : <><RotateCcw size={14} /> Activate</>}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && <DoctorModal initial={modal} meta={meta} onClose={() => setModal(null)} onSaved={(m) => { setModal(null); notify('success', m); load(); }} />}
    </section>
  );
}

/* ---------- Appointments ---------- */
function Appointments({ notify }) {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('');
  const load = useCallback(() => api.get('/appointments', { params: { status } }).then((r) => setRows(r.data.appointments)).catch((e) => notify('error', errMsg(e))), [status, notify]);
  useEffect(() => { load(); }, [load]);

  const act = async (id, action) => {
    try { const { data } = await api.patch(`/appointments/${id}/${action}`); notify('success', data.message); load(); }
    catch (e) { notify('error', errMsg(e)); }
  };

  return (
    <section className="card panel">
      <div className="panel-head">
        <h2>All appointments</h2>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="select-sm" aria-label="Filter by status">
          <option value="">All statuses</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="completed">Completed</option>
        </select>
      </div>
      {rows.length === 0 ? <p className="muted empty-line">No appointments found.</p> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Date and time</th><th>Status</th><th /></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td data-label="ID"><code>{a.code}</code></td>
                  <td data-label="Patient"><strong>{a.patientName}</strong><br /><span className="muted small">{a.patientMobile}</span></td>
                  <td data-label="Doctor">{a.doctorName}<br /><span className="muted small">{a.hospital}</span></td>
                  <td data-label="When">{fmtDate(a.date)}<br /><span className="muted small">{fmtTime(a.time)}</span></td>
                  <td data-label="Status"><StatusBadge status={a.status} /></td>
                  <td className="actions">
                    {a.status === 'pending' && <button className="btn btn-primary btn-sm" onClick={() => act(a.id, 'confirm')}><Check size={14} /> Confirm</button>}
                    {['pending', 'confirmed'].includes(a.status) && <button className="btn btn-danger-outline btn-sm" onClick={() => window.confirm('Cancel this appointment?') && act(a.id, 'cancel')}><X size={14} /> Cancel</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ---------- Page ---------- */
export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [meta, setMeta] = useState({ specializations: [], hospitals: [] });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const notify = useCallback((type, text) => setMsg({ type, text }), []);

  useEffect(() => { api.get('/meta').then((r) => setMeta(r.data)); }, []);
  useEffect(() => {
    if (tab === 'overview') api.get('/admin/stats').then((r) => setStats(r.data)).catch((e) => notify('error', errMsg(e)));
    setMsg({ type: '', text: '' });
  }, [tab, notify]);

  const tabs = [['overview', 'Overview', BarChart3], ['doctors', 'Doctors', Stethoscope], ['appointments', 'Appointments', CalendarRange]];
  return (
    <div className="container section">
      <div className="dash-head"><div><h1>Admin dashboard</h1><p className="muted">Manage doctors and appointments.</p></div></div>
      <div className="admin-tabs">
        {tabs.map(([k, label, Icon]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}><Icon size={16} /> {label}</button>
        ))}
      </div>
      <Alert type={msg.type}>{msg.text}</Alert>
      {tab === 'overview' && <Overview stats={stats} />}
      {tab === 'doctors' && <Doctors meta={meta} notify={notify} />}
      {tab === 'appointments' && <Appointments notify={notify} />}
    </div>
  );
}
