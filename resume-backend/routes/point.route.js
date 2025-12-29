const router = require('express').Router();

const pointController = require('../controllers/point.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');
const verifyIsAdmin = require('../middlewares/verifyIsAdmin.middleware');

router.get('/all-user', verifyIsAuthorized, pointController.getTransactionHistoryForUser);
router.get('/all-admin', verifyIsAuthorized, verifyIsAdmin, pointController.getTransactionHistoryForAdmin);
router.patch('/give/:email', verifyIsAuthorized, verifyIsAdmin, pointController.createAdminGivePoint);

module.exports = router;
