const express = require('express');
const router = express.Router();
const unipileController = require('../controllers/unipileController');

router.get('/accounts', unipileController.getAccounts);
router.get('/profile', unipileController.getProfile);
router.get('/posts', unipileController.getPosts);
router.get('/chats', unipileController.getChats);
// Add more routes as we fully migrate all frontend calls

module.exports = router;
