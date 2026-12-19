const express = require('express');
const {
  register,
  checkAdminExists,
  createFirstAdmin,
  createAdmin,
  login,
  forgotPassword,
  resetPassword,
  getCurrentUser,
} = require('../controllers/authController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/admin-exists', checkAdminExists);
router.post('/first-admin', createFirstAdmin);

// Protected routes
router.post('/create-admin', authenticateToken, authorizeRoles('Admin'), createAdmin);
router.get('/me', authenticateToken, getCurrentUser);

module.exports = router;
