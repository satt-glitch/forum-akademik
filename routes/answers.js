const express = require('express');
const answerController = require('../controllers/answerController');
const { isAuthenticated, isLecturer } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/create', isAuthenticated, isLecturer, answerController.create);
router.post('/accept', isAuthenticated, answerController.accept);

module.exports = router;