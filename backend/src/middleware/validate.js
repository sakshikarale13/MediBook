const { HttpError } = require('./error');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_RE = /^[6-9]\d{9}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const fail = (errors) => {
  throw new HttpError(400, Object.values(errors)[0], errors);
};

const validateRegister = (req, res, next) => {
  const { fullName, email, mobile, password, confirmPassword } = req.body;
  const e = {};
  if (!fullName || fullName.trim().length < 2 || fullName.trim().length > 100) e.fullName = 'Enter your full name (2-100 characters).';
  if (!email || !EMAIL_RE.test(email)) e.email = 'Enter a valid email address.';
  if (!mobile || !MOBILE_RE.test(mobile)) e.mobile = 'Enter a valid 10-digit mobile number.';
  if (!password || password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
    e.password = 'Password must be at least 8 characters with a letter and a number.';
  if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match.';
  if (Object.keys(e).length) fail(e);
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const e = {};
  if (!email || !EMAIL_RE.test(email)) e.email = 'Enter a valid email address.';
  if (!password) e.password = 'Enter your password.';
  if (Object.keys(e).length) fail(e);
  next();
};

const validateBooking = (req, res, next) => {
  const { doctorId, date, time, reason } = req.body;
  const e = {};
  if (!Number.isInteger(Number(doctorId)) || Number(doctorId) < 1) e.doctorId = 'Select a doctor.';
  if (!date || !DATE_RE.test(date) || Number.isNaN(Date.parse(date))) e.date = 'Select a valid date.';
  if (!time || !TIME_RE.test(time)) e.time = 'Select a time slot.';
  if (reason && String(reason).length > 255) e.reason = 'Reason must be 255 characters or fewer.';
  if (Object.keys(e).length) fail(e);
  next();
};

const validateDoctor = (req, res, next) => {
  const { name, specializationId, hospitalId, qualification, experienceYears, consultationFee } = req.body;
  const e = {};
  if (!name || name.trim().length < 3) e.name = 'Doctor name is required (min 3 characters).';
  if (!Number.isInteger(Number(specializationId)) || Number(specializationId) < 1) e.specializationId = 'Select a specialization.';
  if (!Number.isInteger(Number(hospitalId)) || Number(hospitalId) < 1) e.hospitalId = 'Select a hospital.';
  if (!qualification || !qualification.trim()) e.qualification = 'Qualification is required.';
  if (!Number.isInteger(Number(experienceYears)) || Number(experienceYears) < 0 || Number(experienceYears) > 70)
    e.experienceYears = 'Experience must be between 0 and 70 years.';
  if (Number.isNaN(Number(consultationFee)) || Number(consultationFee) < 0) e.consultationFee = 'Enter a valid consultation fee.';
  if (Object.keys(e).length) fail(e);
  next();
};

module.exports = { validateRegister, validateLogin, validateBooking, validateDoctor };
