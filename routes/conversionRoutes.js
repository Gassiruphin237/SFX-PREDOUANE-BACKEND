const express = require('express');
const router = express.Router();
const conversionController = require('../controllers/conversionController');
const { verifyToken } = require('../Middlewares/authMiddleware');
router.use(verifyToken);

router.get('/', conversionController.getConversions);
router.post('/', conversionController.addConversion);

module.exports = router;