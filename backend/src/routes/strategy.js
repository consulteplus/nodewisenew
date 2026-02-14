const express = require('express');
const router = express.Router();
const strategyController = require('../controllers/strategyController');

router.get('/dashboard', strategyController.getDashboardData);
router.post('/generate-posts', strategyController.generatePosts);

module.exports = router;
