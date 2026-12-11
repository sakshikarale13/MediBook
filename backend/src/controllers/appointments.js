const crypto = require('crypto');
const pool = require('../config/db');
const { HttpError, asyncHandler } = require('../middleware/error');
const { getSlots, todayStr } = require('../services/slots');

const APPT_SELECT = `
  SELECT a.id, a.appointment_code AS code, a.appointment_date AS date, TIME_FORMAT(a.appointment_time,'%H:%i') AS time,
         a.reason, a.status, a.created_at AS createdAt, a.patient_id AS patientId, a.doctor_id AS doctorId,
         u.full_name AS patientName, u.email AS patientEmail, u.mobile AS patientMobile,
         d.name AS doctorName, d.consultation_fee AS fee, s.name AS specialization, h.name AS hospital
  FROM appointments a
  JOIN users u ON u.id = a.patient_id
  JOIN doctors d ON d.id = a.doctor_id
  JOIN specializations s ON s.id = d.specialization_id
  JOIN hospitals h ON h.id = d.hospital_id`;

const makeCode = () => `MB-${todayStr().replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

const book = asyncHandler(async (req, res) => {
  const { doctorId, date, time, reason } = req.body;
  const [doctors] = await pool.query('SELECT id FROM doctors WHERE id = ? AND is_active = 1', [doctorId]);
  if (!doctors.length) throw new HttpError(404, 'This doctor is not available for booking.');
  if (date < todayStr()) throw new HttpError(400, 'You cannot book an appointment in the past.');

  // Re-check the slot on the server: it must exist in the doctor's schedule and still be free.
  const slots = await getSlots(doctorId, date);
  const slot = slots.find((s) => s.time === time);
  if (!slot) throw new HttpError(400, 'The doctor does not take appointments at that date and time.');
  if (!slot.available) throw new HttpError(409, 'That slot is no longer available. Please choose another time.');

  const code = makeCode();
  try {
    const [result] = await pool.query(
      "INSERT INTO appointments (appointment_code, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')",
      [code, req.user.id, doctorId, date, `${time}:00`, reason ? reason.trim() : null]
    );
    const [rows] = await pool.query(`${APPT_SELECT} WHERE a.id = ?`, [result.insertId]);
    res.status(201).json({ message: 'Appointment booked successfully.', appointment: rows[0] });
  } catch (e) {
    // The UNIQUE key on active_slot blocks double booking even if two people click at the same moment.
    if (e.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'That slot was just booked by someone else. Please choose another time.');
    throw e;
  }
});

const myAppointments = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`${APPT_SELECT} WHERE a.patient_id = ? ORDER BY a.appointment_date DESC, a.appointment_time DESC`, [req.user.id]);
  res.json({ appointments: rows });
});

const allAppointments = asyncHandler(async (req, res) => {
  const params = [];
  let where = '';
  if (req.query.status) {
    where = 'WHERE a.status = ?';
    params.push(req.query.status);
  }
  const [rows] = await pool.query(`${APPT_SELECT} ${where} ORDER BY a.appointment_date DESC, a.appointment_time DESC`, params);
  res.json({ appointments: rows });
});

const cancel = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [req.params.id]);
  const appt = rows[0];
  if (!appt) throw new HttpError(404, 'Appointment not found.');
  if (req.user.role !== 'admin' && appt.patient_id !== req.user.id) throw new HttpError(403, 'You can only cancel your own appointments.');
  if (appt.status === 'cancelled') throw new HttpError(400, 'This appointment is already cancelled.');
  if (appt.status === 'completed') throw new HttpError(400, 'A completed appointment cannot be cancelled.');
  await pool.query("UPDATE appointments SET status = 'cancelled' WHERE id = ?", [appt.id]);
  res.json({ message: 'Appointment cancelled.' });
});

const confirm = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT status FROM appointments WHERE id = ?', [req.params.id]);
  if (!rows.length) throw new HttpError(404, 'Appointment not found.');
  if (rows[0].status !== 'pending') throw new HttpError(400, `Only pending appointments can be confirmed (current status: ${rows[0].status}).`);
  await pool.query("UPDATE appointments SET status = 'confirmed' WHERE id = ?", [req.params.id]);
  res.json({ message: 'Appointment confirmed.' });
});

module.exports = { book, myAppointments, allAppointments, cancel, confirm };
