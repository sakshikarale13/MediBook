const router = require('express').Router();
const pool = require('../config/db');
const { asyncHandler } = require('../middleware/error');

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const [specializations] = await pool.query('SELECT id, name, description FROM specializations ORDER BY name');
    const [hospitals] = await pool.query('SELECT id, name, city FROM hospitals ORDER BY name');
    res.json({ specializations, hospitals });
  })
);

module.exports = router;
