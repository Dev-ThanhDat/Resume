const router = require('express').Router();

const feedbackController = require('../controllers/feedback.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');
const verifyIsAdmin = require('../middlewares/verifyIsAdmin.middleware');

router.get('/all-user/:templateId', feedbackController.getAllFeedbacksForUser);
router.delete('/delete/:feedbackId', verifyIsAuthorized, feedbackController.deleteFeedback);
router.post('/create', verifyIsAuthorized, feedbackController.createFeedback);
router.put('/update', verifyIsAuthorized, feedbackController.updateFeedback);
router.get('/all-admin', verifyIsAuthorized, verifyIsAdmin, feedbackController.getAllFeedbacksForAdmin);
router.patch('/block/:feedbackId', verifyIsAuthorized, verifyIsAdmin, feedbackController.blockFeedback);

module.exports = router;
