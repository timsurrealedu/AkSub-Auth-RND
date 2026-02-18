const express = require('express');
const { register, login } = require('../controllers/authController');
const router = express.Router();

// Rute untuk registrasi user baru
router.post('/register', register);

// Rute untuk login user
router.post('/login', login);

module.exports = router;
