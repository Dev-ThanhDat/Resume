const router = require('express').Router();

const userController = require('../controllers/user.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');
const verifyIsAdmin = require('../middlewares/verifyIsAdmin.middleware');
const upload = require('../config/multer.config');
const multerErrorHandler = require('../middlewares/multerErrorHandler.middleware');

router.get('/profile', verifyIsAuthorized, userController.getDetailAUser);
router.get('/get-many', verifyIsAuthorized, verifyIsAdmin, userController.getManyUser);
router.get('/get-collaborators', verifyIsAuthorized, verifyIsAdmin, userController.getCollaboratorsUser);
router.post('/create-account', verifyIsAuthorized, verifyIsAdmin, userController.adminCreateUser);
router.patch('/block/:userId', verifyIsAuthorized, verifyIsAdmin, userController.blockAUser);
router.patch('/soft-delete/:userId', verifyIsAuthorized, verifyIsAdmin, userController.softDeleteUser);
router.patch(
  '/update',
  verifyIsAuthorized,
  upload.single('avatar_url'),
  multerErrorHandler,
  userController.updateUserInfo,
);
router.delete('/permanently-delete/:userId', verifyIsAuthorized, verifyIsAdmin, userController.permanentlyDeleteUser);

module.exports = router;
