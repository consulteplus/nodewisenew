const strategyService = require('../services/strategyService');

exports.getDashboardData = (req, res) => {
    try {
        console.log('[StrategyController] Fetching dashboard data...');
        const data = strategyService.getDashboardData();
        console.log('[StrategyController] Data fetched successfully');
        res.json(data);
    } catch (error) {
        console.error('[StrategyController] Error fetching dashboard data:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            details: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

exports.generatePosts = (req, res) => {
    try {
        const { topics } = req.body;
        const posts = strategyService.generatePostsFromTopics(topics || []);
        res.json({ success: true, posts });
    } catch (error) {
        console.error('Error generating posts:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
