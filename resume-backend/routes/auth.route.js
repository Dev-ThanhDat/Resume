const router = require('express').Router();

const authController = require('../controllers/auth.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');
const verifyIsAdmin = require('../middlewares/verifyIsAdmin.middleware');

router.post('/sign-up', authController.signup);
router.post('/sign-in', authController.signin);
router.put('/refresh-token', authController.refreshToken);
router.delete('/logout', authController.logout);
router.put('/reset-password', verifyIsAuthorized, authController.resetPassword);
router.put('/forgot-password', verifyIsAuthorized, verifyIsAdmin, authController.forgotPassword);

module.exports = router;
