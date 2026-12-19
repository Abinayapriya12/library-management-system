const express = require('express');
const {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
} = require('../controllers/bookController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

// Student & Admin can read books
router.get('/', authenticateToken, authorizeRoles('Student', 'Admin'), getAllBooks);
router.get('/:id', authenticateToken, authorizeRoles('Student', 'Admin'), getBookById);

// Only Admin can create, update, or delete books
router.post('/', authenticateToken, authorizeRoles('Admin'), createBook);
router.put('/:id', authenticateToken, authorizeRoles('Admin'), updateBook);
router.delete('/:id', authenticateToken, authorizeRoles('Admin'), deleteBook);

module.exports = router;
