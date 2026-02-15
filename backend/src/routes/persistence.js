const express = require('express');
const router = express.Router();
const persistenceController = require('../controllers/persistenceController');

const authenticateUser = require('../middleware/authMiddleware');

// Strategy Wizard State
router.get('/strategy-state', authenticateUser, persistenceController.getStrategyState);
router.post('/strategy-state', authenticateUser, persistenceController.saveStrategyState);

// User Preferences
router.get('/user-preferences', authenticateUser, persistenceController.getUserPreferences);
router.post('/user-preferences', authenticateUser, persistenceController.saveUserPreferences);

module.exports = router;
