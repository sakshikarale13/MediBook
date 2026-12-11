import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg, fieldErrors } from '../api';
import Alert from '../components/Alert';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(mode, f) {
  const e = {};
  if (mode === 'register') {
    if (f.fullName.trim().length < 2) e.fullName = 'Enter your full name.';
    if (!/^[6-9]\d{9}$/.test(f.mobile)) e.mobile = 'Enter a valid 10-digit mobile number.';
  }
  if (!EMAIL_RE.test(f.email)) e.email = 'Enter a valid email address.';
  if (mode === 'login') {
    if (!f.password) e.password = 'Enter your password.';
  } else {
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) e.password = 'Use at least 8 characters with a letter and a number.';
    if (f.password !== f.confirmPassword) e.confirmPassword = 'Passwords do not match.';
  }
  return e;
}

function Field({ form, errors, set, name, label, type = 'text', placeholder, autoComplete }) {
  return (
    <div className={`field ${errors[name] ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} type={type} value={form[name]} onChange={set(name)} placeholder={placeholder} autoComplete={autoComplete} />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );
}

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(mode, form);
    setErrors(v);
    if (Object.keys(v).length) return setMessage({ type: 'error', text: 'Please fix the highlighted fields.' });
    setBusy(true);
    setMessage({ type: '', text: '' });
    try {
      const user = isLogin ? await login(form.email, form.password) : await register(form);
      setMessage({ type: 'success', text: isLogin ? `Welcome back, ${user.fullName}.` : 'Account created. Redirecting...' });
      setTimeout(() => navigate(location.state?.from || '/dashboard', { replace: true }), 700);
    } catch (err) {
      setErrors(fieldErrors(err));
      setMessage({ type: 'error', text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section auth-wrap">
      <div className="auth-card card">
        <div className="auth-side">
          <HeartPulse size={34} />
          <h2>{isLogin ? 'Welcome back' : 'Create your patient account'}</h2>
          <p>{isLogin ? 'Log in to manage your appointments and book new visits.' : 'Register once and book appointments with local doctors anytime.'}</p>
        </div>
        <form className="auth-form" onSubmit={submit} noValidate>
          <div className="tabs">
            <Link to="/login" className={isLogin ? 'active' : ''}>Login</Link>
            <Link to="/register" className={!isLogin ? 'active' : ''}>Register</Link>
          </div>
          <Alert type={message.type}>{message.text}</Alert>
          {!isLogin && <Field form={form} errors={errors} set={set} name="fullName" label="Full name" placeholder="Aarav Sharma" autoComplete="name" />}
          <Field form={form} errors={errors} set={set} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          {!isLogin && <Field form={form} errors={errors} set={set} name="mobile" label="Mobile number" type="tel" placeholder="9876543210" autoComplete="tel" />}
          <Field form={form} errors={errors} set={set} name="password" label="Password" type="password" placeholder={isLogin ? 'Your password' : 'Min 8 characters, letter and number'} autoComplete={isLogin ? 'current-password' : 'new-password'} />
          {!isLogin && <Field form={form} errors={errors} set={set} name="confirmPassword" label="Confirm password" type="password" placeholder="Repeat your password" autoComplete="new-password" />}
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Please wait...' : isLogin ? 'Login' : 'Create account'}</button>
          {isLogin && <p className="muted small demo-note">Demo patient: patient@medibook.com / Patient@123</p>}
        </form>
      </div>
    </div>
  );
}
