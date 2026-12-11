const router = require('express').Router();
const c = require('../controllers/appointments');
const { authenticate, authorize } = require('../middleware/auth');
const { validateBooking } = require('../middleware/validate');

router.use(authenticate);
router.post('/', authorize('patient'), validateBooking, c.book);
router.get('/my', authorize('patient'), c.myAppointments);
router.get('/', authorize('admin'), c.allAppointments);
router.patch('/:id/cancel', authorize('patient', 'admin'), c.cancel);
router.patch('/:id/confirm', authorize('admin'), c.confirm);

module.exports = router;
