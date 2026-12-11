const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { HttpError, asyncHandler } = require('../middleware/error');

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({ id: u.id, fullName: u.full_name, email: u.email, mobile: u.mobile, role: u.role, createdAt: u.created_at });

const register = asyncHandler(async (req, res) => {
  const { fullName, email, mobile, password } = req.body;
  const cleanEmail = email.trim().toLowerCase();
  const [exists] = await pool.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
  if (exists.length) throw new HttpError(409, 'An account with this email already exists.');

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    "INSERT INTO users (full_name, email, mobile, password_hash, role) VALUES (?, ?, ?, ?, 'patient')",
    [fullName.trim(), cleanEmail, mobile, hash]
  );
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
  res.status(201).json({ message: 'Account created successfully.', token: signToken(rows[0]), user: publicUser(rows[0]) });
});

const makeLogin = (requiredRole) =>
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [req.body.email.trim().toLowerCase()]);
    const user = rows[0];
    const ok = user && (await bcrypt.compare(req.body.password, user.password_hash));
    if (!ok) throw new HttpError(401, 'Incorrect email or password.');
    if (requiredRole && user.role !== requiredRole) throw new HttpError(403, 'This login is for administrators only.');
    if (!requiredRole && user.role === 'admin') throw new HttpError(403, 'Administrators must use the admin login page.');
    res.json({ message: 'Logged in successfully.', token: signToken(user), user: publicUser(user) });
  });

const me = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!rows.length) throw new HttpError(404, 'User not found.');
  res.json({ user: publicUser(rows[0]) });
});

module.exports = { register, login: makeLogin(null), adminLogin: makeLogin('admin'), me };
