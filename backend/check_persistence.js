require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function checkPersistence() {
    console.log('--- Checking Strategy Wizard State ---');
    const { data: strategies, error: sErr } = await supabase
        .from('strategy_wizard_state')
        .select('*');

    if (sErr) console.error('Error fetching strategy state:', sErr);
    else {
        console.log(`Found ${strategies.length} records in strategy_wizard_state.`);
        strategies.forEach(s => {
            console.log(`- User: ${s.user_id} | Content Keys: ${Object.keys(s.content).join(', ')}`);
        });
    }

    console.log('\n--- Checking User Preferences ---');
    const { data: prefs, error: pErr } = await supabase
        .from('user_preferences')
        .select('*');

    if (pErr) console.error('Error fetching preferences:', pErr);
    else {
        console.log(`Found ${prefs.length} records in user_preferences.`);
        prefs.forEach(p => {
            console.log(`- User: ${p.user_id} | Content Keys: ${Object.keys(p.content).join(', ')}`);
        });
    }
}

checkPersistence();
