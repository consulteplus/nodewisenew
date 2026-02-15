const unipileService = require('../services/unipileService');

const getCredentials = (req) => {
    const dsn = req.headers['x-unipile-dsn'];
    const token = req.headers['x-unipile-token'];

    // Fallback to env if not provided (for older clients or server-side only calls)
    return {
        dsn: dsn || process.env.UNIPILE_DSN || 'https://api22.unipile.com:15295/api/v1',
        token: token || process.env.UNIPILE_TOKEN
    };
};

exports.getAccounts = async (req, res) => {
    try {
        const { dsn, token } = getCredentials(req);
        const data = await unipileService.getAccounts(dsn, token);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const { dsn, token } = getCredentials(req);
        const { accountId } = req.query;
        const data = await unipileService.getProfile(dsn, token, accountId);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPosts = async (req, res) => {
    try {
        const { dsn, token } = getCredentials(req);
        const { accountId, identifier, limit } = req.query;
        if (!accountId) return res.status(400).json({ error: 'accountId is required' });

        const data = await unipileService.getPosts(dsn, token, accountId, identifier, limit);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getChats = async (req, res) => {
    try {
        const { dsn, token } = getCredentials(req);
        const { accountId, limit, cursor } = req.query;
        if (!accountId) return res.status(400).json({ error: 'accountId is required' });

        const data = await unipileService.getChats(dsn, token, accountId, { limit, cursor });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getProfileByIdentifier = async (req, res) => {
    try {
        const { dsn, token } = getCredentials(req);
        const { identifier } = req.params;
        const { accountId, sections } = req.query;

        console.log(`[DEBUG Controller] getProfileByIdentifier: identifier=${identifier}, accountId=${accountId}, sections=${sections}`);

        if (!accountId) return res.status(400).json({ error: 'accountId is required' });

        // Ensure sections is passed as an array to the service
        const sectionsArray = Array.isArray(sections) ? sections : (sections ? [sections] : []);

        const data = await unipileService.getProfileByIdentifier(dsn, token, accountId, identifier, sectionsArray);
        res.json(data);
    } catch (error) {
        console.error('[DEBUG Controller] Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.performSearch = async (req, res) => {
    try {
        const { dsn, token } = getCredentials(req);
        const { accountId } = req.query;
        const payload = req.body;

        if (!accountId) return res.status(400).json({ error: 'accountId is required' });

        const data = await unipileService.performSearch(dsn, token, accountId, payload);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getRelations = async (req, res) => {
    try {
        const { dsn, token } = getCredentials(req);
        const { accountId, limit, cursor, filter } = req.query;
        if (!accountId) return res.status(400).json({ error: 'accountId is required' });

        const data = await unipileService.getRelations(dsn, token, accountId, { limit, cursor, filter });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getChatMessages = async (req, res) => {
    try {
        const { dsn, token } = getCredentials(req);
        const { chatId } = req.params;
        const { limit, cursor } = req.query;
        if (!chatId) return res.status(400).json({ error: 'chatId is required' });

        const data = await unipileService.getChatMessages(dsn, token, chatId, { limit, cursor });
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
