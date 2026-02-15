const persistenceService = require('../services/persistenceService');

const getUserId = (req) => {
    // req.user is populated by authMiddleware
    if (!req.user || !req.user.id) {
        throw new Error('User not authenticated');
    }
    return req.user.id;
};

exports.getStrategyState = async (req, res) => {
    try {
        const userId = getUserId(req);
        // The service method name is still getPipeline for now, we should update it too or just call it.
        // Let's assume we update service methods in next step or use existing ones if they weren't renamed.
        // I checked service file content previously, I only changed table strings, not method names.
        // I should stick to service method names or rename them too.
        // To keep it clean, let's just map here for now or update service as well.
        // Service methods are: getPipeline, savePipeline, getSettings, saveSettings.
        const data = await persistenceService.getPipeline(userId);
        res.json(data || {});
    } catch (error) {
        console.error('Persistence Error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.saveStrategyState = async (req, res) => {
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

exports.getUserPreferences = async (req, res) => {
    try {
        const userId = getUserId(req);
        const data = await persistenceService.getSettings(userId);
        res.json(data || {});
    } catch (error) {
        console.error('Persistence Error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.saveUserPreferences = async (req, res) => {
    try {
        const userId = getUserId(req);
        const content = req.body;
        console.log('[Persistence] Saving user preferences for user:', userId);

        await persistenceService.saveSettings(userId, content);
        console.log('[Persistence] Saved successfully!');

        res.json({ success: true });
    } catch (error) {
        console.error('Persistence FULL Error:', error);
        // Return full error details to help debug (in dev environment)
        res.status(500).json({
            error: error.message,
            code: error.code || 'UNKNOWN_ERROR',
            details: error.details || error.hint || 'Check backend logs'
        });
    }
};
