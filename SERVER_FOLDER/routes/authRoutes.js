// Defines the authentication API endpoints and connects them to controller and middleware placeholders.
const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authMiddleware, (_req, res) => {
  res.status(501).json({ message: 'Not Implemented' });
});

module.exports = router;
