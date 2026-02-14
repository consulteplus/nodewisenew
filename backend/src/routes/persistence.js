const express = require('express');
const router = express.Router();
const persistenceController = require('../controllers/persistenceController');

router.get('/pipeline', persistenceController.getPipeline);
router.post('/pipeline', persistenceController.savePipeline);

router.get('/settings', persistenceController.getSettings);
router.post('/settings', persistenceController.saveSettings);

module.exports = router;
