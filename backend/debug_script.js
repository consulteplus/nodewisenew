require('dotenv').config();

console.log('--- Debugging Strategy Service ---');
try {
    const strategyService = require('./src/services/strategyService');
    console.log('Strategy Service Loaded Successfully.');

    const dashboard = strategyService.getDashboardData();
    console.log('Dashboard Data Fetch: Success');
    console.log('Timeline Length:', dashboard.strategy.timeline.length);
} catch (error) {
    console.error('CRITICAL: Strategy Service Failed:', error);
}

console.log('\n--- Debugging Supabase Connectivity ---');
try {
    const { createClient } = require('@supabase/supabase-js');
    console.log('Supabase JS Loaded.');

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_KEY;

    if (!url || !key) {
        console.error('CRITICAL: Missing Supabase Env Vars!');
        console.log('URL:', url);
        console.log('Key:', key ? 'HIDDEN' : 'MISSING');
    } else {
        console.log('Env Vars Present.');
        const supabase = createClient(url, key);
        console.log('Client Created.');

        // Quick test query (will fail if connection bad)
        supabase.from('users').select('count').limit(1).then(({ data, error }) => {
            if (error) {
                console.error('Supabase Query Failed:', error.message);
            } else {
                console.log('Supabase Query Success. Connection OK.');
            }
        }).catch(err => {
            console.error('Supabase Query Exception:', err);
        });
    }
} catch (error) {
    console.error('CRITICAL: Supabase Debug Block Failed:', error);
}
