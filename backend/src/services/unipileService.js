const axios = require('axios');

class UnipileService {
    constructor() {
        this.dsn = process.env.UNIPILE_DSN || 'https://api22.unipile.com:15295/api/v1';
        this.token = process.env.UNIPILE_TOKEN;

        if (!this.token) {
            console.error('UNIPILE_TOKEN is not defined in .env');
        }

        this.client = axios.create({
            baseURL: this.dsn,
            headers: {
                'accept': 'application/json',
                'X-API-KEY': this.token
            }
        });
    }

    async getAccounts() {
        try {
            const response = await this.client.get('/accounts');
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getProfile(accountId) {
        try {
            const url = accountId ? `/users/me?account_id=${accountId}` : '/users/me';
            const response = await this.client.get(url);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getProfileByIdentifier(accountId, identifier, sections = []) {
        try {
            const params = new URLSearchParams({ account_id: accountId });
            sections.forEach(s => params.append('linkedin_sections', s));

            const response = await this.client.get(`/users/${identifier}?${params.toString()}`);
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getPosts(accountId, identifier = 'me', limit = 10) {
        try {
            const response = await this.client.get(`/users/${identifier}/posts`, {
                params: { account_id: accountId, limit }
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getRelations(accountId, options = {}) {
        try {
            const params = { account_id: accountId, limit: options.limit || 20 };
            if (options.cursor) params.cursor = options.cursor;
            if (options.filter) params.filter = options.filter;

            const response = await this.client.get('/users/relations', { params });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getChats(accountId, options = {}) {
        try {
            const params = { account_id: accountId, limit: options.limit || 20 };
            if (options.cursor) params.cursor = options.cursor;

            const response = await this.client.get('/chats', { params });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async getChatMessages(chatId, options = {}) {
        try {
            const params = { limit: options.limit || 50 };
            if (options.cursor) params.cursor = options.cursor;

            const response = await this.client.get(`/chats/${chatId}/messages`, { params });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    async performSearch(accountId, payload) {
        try {
            const response = await this.client.post('/linkedin/search', payload, {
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
