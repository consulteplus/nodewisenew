const strategyService = require('../services/strategyService');

exports.getDashboardData = (req, res) => {
    try {
        const data = strategyService.getDashboardData();
        res.json(data);
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({ error: 'Internal Server Error' });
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
