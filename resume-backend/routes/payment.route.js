const router = require('express').Router();

const paymentController = require('../controllers/payment.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');
const verifyIsAdmin = require('../middlewares/verifyIsAdmin.middleware');

router.get('/by/:code', verifyIsAuthorized, paymentController.getPaymentByCode);
router.get('/all-user', verifyIsAuthorized, paymentController.getPaymentsForUserById);
router.post('/create', verifyIsAuthorized, paymentController.createPayment);
router.get('/all-admin', verifyIsAuthorized, verifyIsAdmin, paymentController.getPaymentsForAdmin);
router.patch('/approve/:code', verifyIsAuthorized, verifyIsAdmin, paymentController.approvePayment);
router.delete('/delete/:paymentId', verifyIsAuthorized, verifyIsAdmin, paymentController.deletePayment);

module.exports = router;
