import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import Alert from '../components/Alert';

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return setError('Enter your admin email and password.');
    setBusy(true);
    setError('');
    try {
      await adminLogin(form.email, form.password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section auth-wrap">
      <form className="card admin-login" onSubmit={submit} noValidate>
        <span className="icon-tile"><ShieldCheck size={22} /></span>
        <h2>Admin login</h2>
        <p className="muted">Restricted area for hospital administrators.</p>
        <Alert>{error}</Alert>
        <div className="field">
          <label htmlFor="ae">Email</label>
          <input id="ae" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="username" />
        </div>
        <div className="field">
          <label htmlFor="ap">Password</label>
          <input id="ap" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
        </div>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Please wait...' : 'Login to dashboard'}</button>
        <p className="muted small demo-note">Demo admin: admin@medibook.com / Admin@123</p>
      </form>
    </div>
  );
}
