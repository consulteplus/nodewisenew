require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

console.log('Testing connection to:', supabaseUrl);
console.log('Using Key Length:', supabaseKey ? supabaseKey.length : 'Missing');

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing credentials in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false,
        autoRefreshToken: false,
    },
    db: {
        schema: 'public',
    },
    global: {
        headers: { 'x-my-custom-header': 'nodewise-test' },
    },
});

async function testConnection() {
    console.log('Initiating connection...');
    try {
        // Simple query to checking a known public table or just auth.users if admin
        // Let's try to query 'users' table, assuming it exists from our schema
        const { data, error, count } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true });

        if (error) {
            console.error('Connection Failed ❌');
            console.error('Error Code:', error.code);
            console.error('Error Message:', error.message);
            console.error('Details:', error.details);
            console.error('Hint:', error.hint);
        } else {
            console.log('Connection Successful! ✅');
            console.log(`Database responded. Count: ${count}`);
        }

    } catch (err) {
        console.error('Unexpected Error:', err.message);
        console.error(err);
    } finally {
        console.log('Test finished.');
    }
}

testConnection();
