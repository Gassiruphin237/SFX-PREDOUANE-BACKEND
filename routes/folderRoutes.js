// routes/folderRoutes.js
const express = require('express');
const router = express.Router();
const folderController = require('../controllers/folderController');
const { verifyToken } = require('../Middlewares/authMiddleware');
router.use(verifyToken);

router.get('/', folderController.getAll); 
router.get('/types', folderController.getTypes); 
router.get('/:id', folderController.getById);  
router.get('/client/:id', folderController.getByClientId); 
router.post('/:id/colisage', folderController.importColisages); 
router.get('/:id/colisage', folderController.getColisages); 
router.post('/', folderController.create); 
router.put('/:id', folderController.update); 
router.post('/:id/generate-note', folderController.generateNoteDetail);
module.exports = router;