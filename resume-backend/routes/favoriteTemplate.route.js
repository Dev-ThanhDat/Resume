const router = require('express').Router();

const favoriteTemplateController = require('../controllers/favoriteTemplate.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');

router.get('/all', verifyIsAuthorized, favoriteTemplateController.getFavoritesByUserId);
router.post('/like/:templateId', verifyIsAuthorized, favoriteTemplateController.favoriteTemplate);

module.exports = router;
