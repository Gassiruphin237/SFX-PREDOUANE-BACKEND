// const express = require('express');
// const router = express.Router();
// const tauxController = require('../controllers/tauxController');
// const { verifyToken } = require('../Middlewares/authMiddleware');
// router.use(verifyToken);

// router.get('/:id', tauxController.getTauxByConversion); 
// router.get('/devises', tauxController.getDevises);
// router.post('/', tauxController.create);
// router.delete('/:id', tauxController.delete);

// module.exports = router;



const express = require('express');
const router = express.Router();
const tauxController = require('../controllers/tauxController');
const { verifyToken } = require('../Middlewares/authMiddleware');
router.use(verifyToken);

router.get('/devises', tauxController.getDevises); 
router.get('/:id', tauxController.getTauxByConversion);
router.post('/', tauxController.create);
router.post('/check/:date', tauxController.checkTauxByDate);
router.delete('/:id', tauxController.delete); 

module.exports = router;