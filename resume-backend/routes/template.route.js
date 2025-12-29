const router = require('express').Router();
const upload = require('../config/multer.config');

const templateController = require('../controllers/template.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');
const verifyIsAdmin = require('../middlewares/verifyIsAdmin.middleware');
const multerErrorHandler = require('../middlewares/multerErrorHandler.middleware');

router.get('/by-id/:templateId', templateController.getTemplateById);
router.get('/by-slug/:slug', templateController.getTemplateById);
router.get('/all-user', templateController.getAllTemplateForUser);
router.get('/all-admin', verifyIsAuthorized, verifyIsAdmin, templateController.getAllTemplateForAdmin);
router.post(
  '/create',
  verifyIsAuthorized,
  verifyIsAdmin,
  upload.single('preview_url'),
  multerErrorHandler,
  templateController.createATemplate,
);
router.put(
  '/update/:templateId',
  verifyIsAuthorized,
  verifyIsAdmin,
  upload.single('preview_url'),
  multerErrorHandler,
  templateController.updateTemplate,
);
router.delete('/delete/:templateId', verifyIsAuthorized, verifyIsAdmin, templateController.deleteTemplate);
router.patch('/soft-delete/:templateId', verifyIsAuthorized, verifyIsAdmin, templateController.softDeleteTemplate);
router.patch('/block/:templateId', verifyIsAuthorized, verifyIsAdmin, templateController.blockTemplate);
router.patch('/free/:templateId', verifyIsAuthorized, verifyIsAdmin, templateController.freeTemplate);

module.exports = router;
