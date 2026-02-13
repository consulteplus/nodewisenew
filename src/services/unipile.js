export const UnipileService = {
    /**
     * Fetch all connected accounts.
     * @param {string} dsn - Unipile API URL
     * @param {string} token - API Key
     * @returns {Promise<Object>} List of accounts
     */
    async getAccounts(dsn, token) {
        if (!dsn) throw new Error('DSN is required');
        if (!token) throw new Error('Token is required');

        // Clean inputs
        const cleanDsn = dsn.trim().replace(/\/$/, ''); // Remove trailing slash
        const cleanToken = token.trim();

        const response = await fetch(`${cleanDsn}/accounts`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Unipile API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Fetch the authenticated user's profile.
     * @param {string} dsn - Unipile API URL
     * @param {string} token - The Unipile Access Token
     * @param {string} [accountId] - Optional Account ID if required
     * @returns {Promise<Object>} The user profile data
     */
    async getProfile(dsn, token, accountId) {
        if (!dsn) throw new Error('DSN is required');
        if (!token) throw new Error('Token is required');

        // Clean inputs
        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        // Construct URL with account_id if provided
        const url = accountId
            ? `${cleanDsn}/users/me?account_id=${accountId}`
            : `${cleanDsn}/users/me`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Unipile API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Fetch user profile by identifier (e.g. LinkedIn URL or ID).
     * @param {string} dsn - Unipile API URL
     * @param {string} token - Access Token
     * @param {string} accountId - Connected Account ID
     * @param {string} identifier - Profile ID or URL
     * @returns {Promise<Object>} Profile data
     */
    async getProfileByIdentifier(dsn, token, accountId, identifier, sections = []) {
        if (!dsn) throw new Error('DSN is required');
        if (!token) throw new Error('Token is required');
        if (!accountId) throw new Error('Account ID is required');
        if (!identifier) throw new Error('Identifier is required');

        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        const params = new URLSearchParams({
            account_id: accountId
        });

        // Add sections if provided
        if (sections && sections.length > 0) {
            sections.forEach(section => params.append('linkedin_sections', section));
        }

        // Endpoint: /users/{identifier}
        const response = await fetch(`${cleanDsn}/users/${identifier}?${params.toString()}`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Unipile API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Fetch posts for a specific account.
     * @param {string} dsn - Unipile API URL
     * @param {string} token - Access Token
     * @param {string} accountId - Connected Account ID
     * @param {string} [identifier='me'] - User identifier (default 'me' for authenticated user)
     * @param {number} [limit=10] - Number of posts to fetch
     * @returns {Promise<Object>} List of posts
     */
    async getPosts(dsn, token, accountId, identifier = 'me', limit = 10) {
        if (!dsn) throw new Error('DSN is required');
        if (!token) throw new Error('Token is required');
        if (!accountId) throw new Error('Account ID is required');

        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        const params = new URLSearchParams({
            account_id: accountId,
            limit: limit.toString()
        });

        // Use /users/{identifier}/posts endpoint
        const response = await fetch(`${cleanDsn}/users/${identifier}/posts?${params.toString()}`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Unipile API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Fetch user relations (connections).
     * @param {string} dsn - Unipile API URL
     * @param {string} token - Access Token
     * @param {string} accountId - Connected Account ID
     * @param {Object} [options={}] - Query options (limit, cursor, filter)
     * @returns {Promise<Object>} List of relations
     */
    async getRelations(dsn, token, accountId, options = {}) {
        if (!dsn) throw new Error('DSN is required');
        if (!token) throw new Error('Token is required');
        if (!accountId) throw new Error('Account ID is required');

        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        const params = new URLSearchParams({
            account_id: accountId,
            limit: (options.limit || 20).toString()
        });

        if (options.cursor) params.append('cursor', options.cursor);
        if (options.filter) params.append('filter', options.filter);

        const response = await fetch(`${cleanDsn}/users/relations?${params.toString()}`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Unipile API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Fetch the user identifier.
     * @param {string} dsn - Unipile API URL
     * @param {string} token - Access Token
     * @returns {Promise<Object>} User identifier data
     */
    /**
     * Fetch chats/inbox messages.
     * @param {string} dsn - Unipile API URL
     * @param {string} token - Access Token
     * @param {string} accountId - Connected Account ID
     * @param {Object} [options={}] - Query options (limit, cursor)
     * @returns {Promise<Object>} List of chats
     */
    async getChats(dsn, token, accountId, options = {}) {
        if (!dsn) throw new Error('DSN is required');
        if (!token) throw new Error('Token is required');
        if (!accountId) throw new Error('Account ID is required');

        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        const params = new URLSearchParams({
            account_id: accountId,
            limit: (options.limit || 20).toString()
        });

        if (options.cursor) params.append('cursor', options.cursor);

        const response = await fetch(`${cleanDsn}/chats?${params.toString()}`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Unipile API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Fetch messages for a specific chat.
     * @param {string} dsn
     * @param {string} token
     * @param {string} chatId
     * @param {Object} options
     */
    async getChatMessages(dsn, token, chatId, options = {}) {
        if (!dsn) throw new Error('DSN is required');
        if (!token) throw new Error('Token is required');
        if (!chatId) throw new Error('Chat ID is required');

        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        const params = new URLSearchParams({
            limit: (options.limit || 50).toString()
        });
        if (options.cursor) params.append('cursor', options.cursor);

        const response = await fetch(`${cleanDsn}/chats/${chatId}/messages?${params.toString()}`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Unipile API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Fetch the user identifier.
     * @param {string} dsn - Unipile API URL
     * @param {string} token - Access Token
     * @param {string} accountId - Connected Account ID
     * @returns {Promise<Object>} User identifier data
     */
    /**
     * Fetch user identifier.
     * @param {string} dsn - Unipile API URL
     * @param {string} token - Access Token
     * @param {string} accountId - Connected Account ID
     * @returns {Promise<Object>} User identifier data
     */
    async getUserIdentifier(dsn, token, accountId) {
        if (!dsn) throw new Error('DSN is required');
        if (!token) throw new Error('Token is required');
        if (!accountId) throw new Error('Account ID is required');

        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        const params = new URLSearchParams({
            account_id: accountId
        });

        const response = await fetch(`${cleanDsn}/users/identifier?${params.toString()}`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Unipile API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Get Search Parameters (IDs for Locations, Industries, etc.)
     * @param {string} dsn 
     * @param {string} token 
     * @param {string} accountId 
     * @param {string} type - LOCATION, INDUSTRY, COMPANY, SCHOOL, LANGUAGE, SERVICE_CATEGORY
     * @param {string} keywords 
     * @returns {Promise<Object>} List of parameters
     */
    async getSearchParameters(dsn, token, accountId, type, keywords) {
        if (!dsn || !token || !accountId) throw new Error('Missing credentials');

        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        const params = new URLSearchParams({
            account_id: accountId,
            type: type,
            keywords: keywords,
            limit: '10'
        });

        const response = await fetch(`${cleanDsn}/linkedin/search/parameters?${params.toString()}`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken
            }
        });

        if (!response.ok) {
            // Depending on API strictness, 404 might mean no results or endpoint error.
            // But usually this endpoint returns empty list if no match.
            const errorText = await response.text();
            throw new Error(`Search Params Error: ${response.status} - ${errorText}`);
        }

        return await response.json();
    },

    /**
     * Perform LinkedIn Search
     * @param {string} dsn 
     * @param {string} token 
     * @param {string} accountId 
     * @param {Object} payload - The search payload (api, category, filters...)
     * @returns {Promise<Object>} Search results
     */
    async performSearch(dsn, token, accountId, payload) {
        if (!dsn || !token || !accountId) throw new Error('Missing credentials');

        const cleanDsn = dsn.trim().replace(/\/$/, '');
        const cleanToken = token.trim();

        // Ensure account_id is in query param as per docs, even if payload has it? 
        // Docs say POST /linkedin/search?account_id=...
        const params = new URLSearchParams({
            account_id: accountId
        });

        const response = await fetch(`${cleanDsn}/linkedin/search?${params.toString()}`, {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': cleanToken,
                'content-type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Search Exec Error: ${response.status} - ${errorText}`);
        }

        return await response.json();
    }
};
