const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { redirectIfAuthenticated, isAuthenticated } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const loginValidation = [
  body('email')
    .isEmail().withMessage('Email harus valid')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password harus diisi')
];

const registerValidation = [
  body('username')
    .isLength({ min: 3 }).withMessage('Username minimal 3 karakter')
    .isAlphanumeric().withMessage('Username hanya boleh mengandung huruf dan angka')
    .trim(),
  body('email')
    .isEmail().withMessage('Email harus valid')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password minimal 6 karakter')
    .trim(),
  body('nama_lengkap')
    .notEmpty().withMessage('Nama lengkap harus diisi')
    .trim()
];

// Routes
router.get('/login', redirectIfAuthenticated, authController.showLogin);
router.post('/login', loginValidation, authController.login);

router.get('/register', redirectIfAuthenticated, authController.showRegister);
router.post('/register', registerValidation, authController.register);

router.post('/logout', authController.logout);
router.get('/profile', isAuthenticated, authController.showProfile);

module.exports = router;