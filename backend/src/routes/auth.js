const router = require('express').Router();
const c = require('../controllers/auth');
const { validateRegister, validateLogin } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');

router.post('/register', validateRegister, c.register);
router.post('/login', validateLogin, c.login);
router.post('/admin/login', validateLogin, c.adminLogin);
router.get('/me', authenticate, c.me);

module.exports = router;
