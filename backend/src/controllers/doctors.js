const pool = require('../config/db');
const { HttpError, asyncHandler } = require('../middleware/error');
const { getSlots, todayStr } = require('../services/slots');

const DOCTOR_SELECT = `
  SELECT d.id, d.name, d.qualification, d.experience_years AS experienceYears, d.consultation_fee AS consultationFee,
         d.photo_url AS photoUrl, d.bio, d.is_active AS isActive,
         s.id AS specializationId, s.name AS specialization,
         h.id AS hospitalId, h.name AS hospital, h.city
  FROM doctors d
  JOIN specializations s ON s.id = d.specialization_id
  JOIN hospitals h ON h.id = d.hospital_id`;

// GET /api/doctors?search=&specialization=&hospital=&limit=
const listDoctors = asyncHandler(async (req, res) => {
  const { search, specialization, hospital, limit } = req.query;
  const where = ['d.is_active = 1'];
  const params = [];
  if (search) {
    where.push('d.name LIKE ?');
    params.push(`%${search.trim()}%`);
  }
  if (specialization) {
    where.push('s.id = ?');
    params.push(Number(specialization));
  }
  if (hospital) {
    where.push('h.id = ?');
    params.push(Number(hospital));
  }
  let sql = `${DOCTOR_SELECT} WHERE ${where.join(' AND ')} ORDER BY d.experience_years DESC, d.name`;
  if (limit && Number(limit) > 0) {
    sql += ' LIMIT ?';
    params.push(Math.min(Number(limit), 50));
  }
  const [rows] = await pool.query(sql, params);
  res.json({ doctors: rows });
});

const getDoctor = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`${DOCTOR_SELECT} WHERE d.id = ? AND d.is_active = 1`, [req.params.id]);
  if (!rows.length) throw new HttpError(404, 'Doctor not found.');
  const [days] = await pool.query(
    "SELECT day_of_week AS day, TIME_FORMAT(start_time,'%H:%i') AS startTime, TIME_FORMAT(end_time,'%H:%i') AS endTime FROM doctor_availability WHERE doctor_id = ? ORDER BY day_of_week",
    [req.params.id]
  );
  res.json({ doctor: rows[0], availability: days });
});

// GET /api/doctors/:id/slots?date=YYYY-MM-DD
const doctorSlots = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || Number.isNaN(Date.parse(date))) throw new HttpError(400, 'Provide a valid date (YYYY-MM-DD).');
  if (date < todayStr()) throw new HttpError(400, 'Past dates cannot be booked.');
  const slots = await getSlots(req.params.id, date);
  res.json({ date, slots });
});

module.exports = { listDoctors, getDoctor, doctorSlots, DOCTOR_SELECT };
