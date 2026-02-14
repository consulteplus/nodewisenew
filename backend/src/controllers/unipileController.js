const unipileService = require('../services/unipileService');

exports.getAccounts = async (req, res) => {
    try {
        const data = await unipileService.getAccounts();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const { accountId } = req.query;
        const data = await unipileService.getProfile(accountId);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPosts = async (req, res) => {
    try {
        const { accountId, identifier, limit } = req.query;
        if (!accountId) return res.status(400).json({ error: 'accountId is required' });

        const data = await unipileService.getPosts(accountId, identifier, limit);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getChats = async (req, res) => {
    try {
        const { accountId, limit, cursor } = req.query;
        if (!accountId) return res.status(400).json({ error: 'accountId is required' });

        const data = await unipileService.getChats(accountId, { limit, cursor });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Add other methods as needed: getRelations, getChatMessages, performSearch
// We verify that sensitive operations are authenticated/authorized here if we had auth middleware.
