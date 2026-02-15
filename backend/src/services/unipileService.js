const axios = require('axios');

class UnipileService {
    // Helper to create client with dynamic credentials
    getClient(dsn, token) {
        if (!dsn || !token) {
            throw new Error('Unipile DSN and Token are required.');
        }
        return axios.create({
            baseURL: dsn,
            headers: {
                'accept': 'application/json',
                'X-API-KEY': token
            }
        });
    }

    async getAccounts(dsn, token) {
        try {
            const client = this.getClient(dsn, token);
            const response = await client.get('/accounts');
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getProfile(dsn, token, accountId) {
        try {
            const client = this.getClient(dsn, token);
            const url = accountId ? `/users/me?account_id=${accountId}` : '/users/me';
            const response = await client.get(url);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getProfileByIdentifier(dsn, token, accountId, identifier, sections = []) {
        try {
            const client = this.getClient(dsn, token);
            console.log(`[DEBUG Service] getProfileByIdentifier: identifier=${identifier}, sections=${sections}`);
            const params = new URLSearchParams({ account_id: accountId });
            sections.forEach(s => params.append('linkedin_sections', s));

            const url = `/users/${identifier}?${params.toString()}`;
            console.log(`[DEBUG Service] Request URL: ${url}`);

            const response = await client.get(url);
            // console.log(`[DEBUG Service] Response keys: ${Object.keys(response.data)}`);
            return response.data;
        } catch (error) {
            console.error('[DEBUG Service] Error:', error.response?.data || error.message);
            this.handleError(error);
        }
    }

    async getPosts(dsn, token, accountId, identifier = 'me', limit = 10) {
        try {
            const client = this.getClient(dsn, token);
            const response = await client.get(`/users/${identifier}/posts`, {
                params: { account_id: accountId, limit }
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getRelations(dsn, token, accountId, options = {}) {
        try {
            const client = this.getClient(dsn, token);
            const params = { account_id: accountId, limit: options.limit || 20 };
            if (options.cursor) params.cursor = options.cursor;
            if (options.filter) params.filter = options.filter;

            const response = await client.get('/users/relations', { params });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getChats(dsn, token, accountId, options = {}) {
        try {
            const client = this.getClient(dsn, token);
            const params = { account_id: accountId, limit: options.limit || 20 };
            if (options.cursor) params.cursor = options.cursor;

            const response = await client.get('/chats', { params });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getChatMessages(dsn, token, chatId, options = {}) {
        try {
            const client = this.getClient(dsn, token);
            const params = { limit: options.limit || 50 };
            if (options.cursor) params.cursor = options.cursor;

            const response = await client.get(`/chats/${chatId}/messages`, { params });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async performSearch(dsn, token, accountId, payload) {
        try {
            const client = this.getClient(dsn, token);
            const response = await client.post('/linkedin/search', payload, {
                params: { account_id: accountId }
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    handleError(error) {
        console.error('Unipile Service Error:', error.response?.data || error.message);
        throw new Error(error.response?.data?.message || error.message);
    }
}

module.exports = new UnipileService();
