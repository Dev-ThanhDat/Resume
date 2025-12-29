const router = require('express').Router();

const levelController = require('../controllers/level.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');
const verifyIsAdmin = require('../middlewares/verifyIsAdmin.middleware');

router.get('/all-user', levelController.getAlllevelForUser);
router.get('/all-admin', verifyIsAuthorized, verifyIsAdmin, levelController.getAllLevelsForAdmin);
router.post('/create', verifyIsAuthorized, verifyIsAdmin, levelController.createALevel);
router.put('/update/:levelId', verifyIsAuthorized, verifyIsAdmin, levelController.updateLevel);
router.delete('/delete/:levelId', verifyIsAuthorized, verifyIsAdmin, levelController.deleteLevel);

module.exports = router;
