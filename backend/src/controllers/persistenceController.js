const persistenceService = require('../services/persistenceService');

// Helper to get user ID. In a real app, this comes from req.user (middleware).
// For now, we might accept it in body or header, or hardcode a 'default-user' for single-user MVP.
const getUserId = (req) => {
    return req.headers['x-user-id'] || '00000000-0000-0000-0000-000000000000';
};

exports.getPipeline = async (req, res) => {
    try {
        const userId = getUserId(req);
        const data = await persistenceService.getPipeline(userId);
        res.json(data || {}); // Return empty object if not found
    } catch (error) {
        console.error('Persistence Error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.savePipeline = async (req, res) => {
    try {
        const userId = getUserId(req);
        const content = req.body;
        await persistenceService.savePipeline(userId, content);
        res.json({ success: true });
    } catch (error) {
        console.error('Persistence Error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.getSettings = async (req, res) => {
    try {
        const userId = getUserId(req);
        const data = await persistenceService.getSettings(userId);
        res.json(data || {});
    } catch (error) {
        console.error('Persistence Error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.saveSettings = async (req, res) => {
    try {
        const userId = getUserId(req);
        const content = req.body;
        await persistenceService.saveSettings(userId, content);
        res.json({ success: true });
    } catch (error) {
        console.error('Persistence Error:', error);
        res.status(500).json({ error: error.message });
    }
};
