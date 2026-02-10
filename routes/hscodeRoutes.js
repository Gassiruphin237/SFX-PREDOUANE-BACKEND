const express = require('express');
const router = express.Router();
const hsCodeController = require('../controllers/hsCodeController');
const { verifyToken } = require('../Middlewares/authMiddleware');

router.use(verifyToken);

router.get('/', hsCodeController.getAll);
router.get('/:id', hsCodeController.getById);
router.post('/', hsCodeController.create);
router.put('/:id', hsCodeController.update);
router.delete('/:id', hsCodeController.delete);
router.post('/bulk', hsCodeController.bulkCreate);

module.exports = router;