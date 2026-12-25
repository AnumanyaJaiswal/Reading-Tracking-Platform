const express = require('express')

const router = express.Router();
const {
    registerUser,
    loginUser,
    verifyEmail,
    resendVerificationEmail,
    requestPasswordReset,
    resetPassword,
    getCurrentUser,
    logoutUser,
} = require('../controllers/authcontrollers')
const authmiddleware = require('../middlewares/authmiddleware')

router.post('/signup' , registerUser);
router.post('/login' , loginUser);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerificationEmail);
router.post('/forgot-password', requestPasswordReset);
router.post('/reset-password', resetPassword);

router.get('/me' , authmiddleware , getCurrentUser);

router.post('/logout' , logoutUser);

module.exports = router;