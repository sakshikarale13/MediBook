const pool = require('../config/db');
const { HttpError, asyncHandler } = require('../middleware/error');
const { DOCTOR_SELECT } = require('./doctors');
const { fetchAnalytics } = require('../services/analytics');

const listAllDoctors = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`${DOCTOR_SELECT} ORDER BY d.is_active DESC, d.name`);
  res.json({ doctors: rows });
});

const fields = (b) => [
  b.name.trim(),
  Number(b.specializationId),
  Number(b.hospitalId),
  b.qualification.trim(),
  Number(b.experienceYears),
  Number(b.consultationFee),
  b.photoUrl ? b.photoUrl.trim() : null,
  b.bio ? b.bio.trim() : null,
];

const checkRefs = async (b) => {
  const [s] = await pool.query('SELECT id FROM specializations WHERE id = ?', [b.specializationId]);
  const [h] = await pool.query('SELECT id FROM hospitals WHERE id = ?', [b.hospitalId]);
  if (!s.length) throw new HttpError(400, 'Selected specialization does not exist.');
  if (!h.length) throw new HttpError(400, 'Selected hospital does not exist.');
};

const addDoctor = asyncHandler(async (req, res) => {
  await checkRefs(req.body);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.query(
      'INSERT INTO doctors (name, specialization_id, hospital_id, qualification, experience_years, consultation_fee, photo_url, bio) VALUES (?,?,?,?,?,?,?,?)',
      fields(req.body)
    );
    // Default schedule: Monday to Saturday, 09:00-17:00, 30-minute slots
    await conn.query(
      `INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_minutes)
       SELECT ?, dow, '09:00:00', '17:00:00', 30 FROM (SELECT 1 dow UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) w`,
      [r.insertId]
    );
    await conn.commit();
    res.status(201).json({ message: 'Doctor added.', id: r.insertId });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
});

const updateDoctor = asyncHandler(async (req, res) => {
  await checkRefs(req.body);
  const isActive = req.body.isActive === undefined ? 1 : req.body.isActive ? 1 : 0;
  const [r] = await pool.query(
    'UPDATE doctors SET name=?, specialization_id=?, hospital_id=?, qualification=?, experience_years=?, consultation_fee=?, photo_url=?, bio=?, is_active=? WHERE id=?',
    [...fields(req.body), isActive, req.params.id]
  );
  if (!r.affectedRows) throw new HttpError(404, 'Doctor not found.');
  res.json({ message: 'Doctor updated.' });
});

// Soft delete: keeps appointment history intact.
const deactivateDoctor = asyncHandler(async (req, res) => {
  const [r] = await pool.query('UPDATE doctors SET is_active = 0 WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) throw new HttpError(404, 'Doctor not found.');
  res.json({ message: 'Doctor deactivated. Existing appointment records are kept.' });
});

const stats = asyncHandler(async (req, res) => {
  const [[d]] = await pool.query('SELECT COUNT(*) AS c FROM doctors WHERE is_active = 1');
  const [[p]] = await pool.query("SELECT COUNT(*) AS c FROM users WHERE role = 'patient'");
  const [[a]] = await pool.query('SELECT COUNT(*) AS c FROM appointments');
  const analytics = await fetchAnalytics(); // data comes from the Python FastAPI service
  res.json({ totalDoctors: d.c, totalPatients: p.c, totalAppointments: a.c, analytics });
});

module.exports = { listAllDoctors, addDoctor, updateDoctor, deactivateDoctor, stats };
