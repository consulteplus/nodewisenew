const express = require('express');
const router = express.Router();
const unipileController = require('../controllers/unipileController');

router.get('/accounts', unipileController.getAccounts);
router.get('/profile', unipileController.getProfile);
router.get('/posts', unipileController.getPosts);
router.get('/chats', unipileController.getChats);
router.get('/profile/:identifier', unipileController.getProfileByIdentifier);
router.post('/search', unipileController.performSearch);
router.get('/relations', unipileController.getRelations);
router.get('/chats/:chatId/messages', unipileController.getChatMessages);

module.exports = router;
