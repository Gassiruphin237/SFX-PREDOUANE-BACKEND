const express = require('express');
const router = express.Router();
const regimeController = require('../controllers/regimeController');
const { verifyToken } = require('../Middlewares/authMiddleware');
router.get('/', verifyToken, regimeController.getAll);
router.get('/all-clients', verifyToken, regimeController.getAllRegimes);
router.get('/client/:clientId', regimeController.getByClientId);
router.delete('/:id',verifyToken, regimeController.deleteRegimeByClient);
module.exports = router;