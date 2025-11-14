const express = require('express');
const commentController = require('../controllers/commentController');
const { isAuthenticated } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/create', isAuthenticated, commentController.create);

module.exports = router;