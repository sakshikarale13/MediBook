const pool = require('../config/db');

const pad = (n) => String(n).padStart(2, '0');
const toMin = (t) => {
  const [h, m] = t.split(':');
  return Number(h) * 60 + Number(m);
};
const toTime = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

/**
 * Returns every slot of the day for a doctor: [{ time: '09:30', available: true }]
 * A slot is unavailable when it is already booked (not cancelled) or already past today.
 */
async function getSlots(doctorId, date) {
  if (date < todayStr()) return [];
  const dayOfWeek = new Date(`${date}T00:00:00`).getDay(); // 0 = Sunday
  const [rows] = await pool.query(
    'SELECT start_time, end_time, slot_minutes FROM doctor_availability WHERE doctor_id = ? AND day_of_week = ?',
    [doctorId, dayOfWeek]
  );
  if (!rows.length) return [];

  const [booked] = await pool.query(
    "SELECT TIME_FORMAT(appointment_time, '%H:%i') AS t FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status <> 'cancelled'",
    [doctorId, date]
  );
  const taken = new Set(booked.map((b) => b.t));
  const { start_time, end_time, slot_minutes } = rows[0];
  const slots = [];
  for (let m = toMin(start_time); m + slot_minutes <= toMin(end_time); m += slot_minutes) {
    const time = toTime(m);
    const isPast = date === todayStr() && m <= nowMinutes();
    slots.push({ time, available: !taken.has(time) && !isPast });
  }
  return slots;
}

module.exports = { getSlots, todayStr, nowMinutes, toMin };
