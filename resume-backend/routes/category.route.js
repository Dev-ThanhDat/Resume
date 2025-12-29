const router = require('express').Router();

const categoryController = require('../controllers/category.controller');
const verifyIsAuthorized = require('../middlewares/verifyIsAuthorized.middleware');
const verifyIsAdmin = require('../middlewares/verifyIsAdmin.middleware');

router.get('/all-user', categoryController.getAllCategoriesForUser);
router.get('/all-admin', verifyIsAuthorized, verifyIsAdmin, categoryController.getAllCategoriesForAdmin);
router.post('/create', verifyIsAuthorized, verifyIsAdmin, categoryController.createACategory);
router.put('/update/:categoryId', verifyIsAuthorized, verifyIsAdmin, categoryController.updateCategory);
router.delete('/delete/:categoryId', verifyIsAuthorized, verifyIsAdmin, categoryController.deleteCategory);

module.exports = router;
