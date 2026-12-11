const jwt = require('jsonwebtoken');
const { HttpError } = require('./error');

const authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Please log in to continue.'));
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (e) {
    next(new HttpError(401, 'Your session has expired. Please log in again.'));
  }
};

// Role-based authorization: authorize('admin')
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new HttpError(403, 'You do not have permission to do this.'));
  }
  next();
};

module.exports = { authenticate, authorize };
