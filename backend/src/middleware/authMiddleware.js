const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.warn('Supabase credentials missing in backend .env. Auth middleware will fail.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

const authenticateUser = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    // console.log('[Auth Middleware] Header:', authHeader ? 'Present' : 'Missing');

    if (!authHeader) {
        console.warn('[Auth Middleware] Missing Authorization Header');
        return res.status(401).json({ error: 'Authorization header missing' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        console.warn('[Auth Middleware] Missing Token in Header');
        return res.status(401).json({ error: 'Token missing' });
    }

    try {
        // Debug Token Expiration
        const payloadBase64 = token.split('.')[1];
        if (payloadBase64) {
            const payload = JSON.parse(Buffer.from(payloadBase64, 'base64').toString());
            const exp = payload.exp;
            const now = Math.floor(Date.now() / 1000);
            console.log(`[Auth Middleware] Token Exp: ${exp}, Now: ${now}, Valid: ${exp > now}`);
            if (exp <= now) {
                console.warn('[Auth Middleware] Token EXPIRED!');
            }
        }

        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            console.error('[Auth Middleware] Auth Error:', error?.message || 'No user found');
            return res.status(401).json({ error: 'Invalid token' });
        }

        // console.log('[Auth Middleware] User Authenticated:', user.id);
        req.user = user;
        next();
    } catch (err) {
        console.error('Auth Middleware Exception:', err);
        res.status(500).json({
            error: 'Internal Server Error',
            details: err.message,
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
};

module.exports = authenticateUser;
