const router = require('express').Router();
const c = require('../controllers/admin');
const { authenticate, authorize } = require('../middleware/auth');
const { validateDoctor } = require('../middleware/validate');

router.use(authenticate, authorize('admin'));
router.get('/stats', c.stats);
router.get('/doctors', c.listAllDoctors);
router.post('/doctors', validateDoctor, c.addDoctor);
router.put('/doctors/:id', validateDoctor, c.updateDoctor);
router.delete('/doctors/:id', c.deactivateDoctor);

module.exports = router;
