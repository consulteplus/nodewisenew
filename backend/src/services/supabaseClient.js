const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

let supabase;

if (supabaseUrl && supabaseKey && supabaseUrl !== 'your_project_url') {
    supabase = createClient(supabaseUrl, supabaseKey);
} else {
    console.warn('⚠️ Supabase credentials missing or default. Persistence will be disabled.');
    // Mock enough of the client to avoid immediate undefined errors
    supabase = {
        from: () => ({
            select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }),
            upsert: () => ({ select: () => Promise.resolve({ data: null, error: null }) })
        })
    };
}

module.exports = supabase;
