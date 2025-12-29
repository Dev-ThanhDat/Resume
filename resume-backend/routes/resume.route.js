const router = require('express').Router();

const upload = require('../config/multer.config');
const multerErrorHandler = require('../middlewares/multerErrorHandler.middleware');
const resumeController = require('../controllers/resume.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');

router.post('/create', verifyIsAuthorized, resumeController.createResume);
router.get('/all', verifyIsAuthorized, resumeController.getResumesByUser);
router.get('/by/:resumeId', verifyIsAuthorized, resumeController.getResumeById);
router.patch('/update-title/:resumeId', verifyIsAuthorized, resumeController.updateTitleResume);
router.put(
  '/update/:resumeId',
  verifyIsAuthorized,
  upload.single('avatar_url'),
  multerErrorHandler,
  resumeController.updateResume,
);
router.delete('/delete/:resumeId', verifyIsAuthorized, resumeController.deleteResume);

module.exports = router;
