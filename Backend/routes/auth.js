const express = require('express');
const router = express.Router();
const authController = require('../Controllers/AuthController'); // C majuscule !

router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/logout', authController.logout);
router.get('/check', authController.checkAuth);

module.exports = router;