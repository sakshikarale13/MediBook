const router = require('express').Router();
const c = require('../controllers/doctors');

router.get('/', c.listDoctors);
router.get('/:id/slots', c.doctorSlots);
router.get('/:id', c.getDoctor);

module.exports = router;
