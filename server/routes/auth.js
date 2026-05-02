const express = require('express');
const router = express.Router();
const { register, login, logout, refreshTokenHandler } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh-token', refreshTokenHandler);

module.exports = router;
