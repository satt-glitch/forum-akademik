const express = require('express');
const { body } = require('express-validator');
const questionController = require('../controllers/questionController');
const { isAuthenticated } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const questionValidation = [
  body('title')
    .notEmpty().withMessage('Judul harus diisi')
    .isLength({ min: 10 }).withMessage('Judul minimal 10 karakter')
    .trim(),
  body('body')
    .notEmpty().withMessage('Isi pertanyaan harus diisi')
    .isLength({ min: 20 }).withMessage('Isi pertanyaan minimal 20 karakter')
    .trim(),
  body('tags')
    .optional()
    .trim()
];

// Routes
router.get('/', questionController.showAll);
router.get('/create', isAuthenticated, questionController.showCreateForm);
router.post('/create', isAuthenticated, questionValidation, questionController.create);
router.get('/:id', questionController.showDetail);
router.get('/tag/:tag', questionController.showByTag);

module.exports = router;