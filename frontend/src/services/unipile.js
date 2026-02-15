import axios from 'axios';

const api = axios.create({
    baseURL: '/api/unipile'
});

export const UnipileService = {
    // Helper to get headers
    getHeaders(dsn, token) {
        return {
            'x-unipile-dsn': dsn,
            'x-unipile-token': token
        };
    },

    async getAccounts(dsn, token) {
        const response = await api.get('/accounts', {
            headers: this.getHeaders(dsn, token)
        });
        return response.data;
    },

    async getProfile(dsn, token, accountId) {
        const response = await api.get('/profile', {
            params: { accountId },
            headers: this.getHeaders(dsn, token)
        });
        return response.data;
    },

    async getProfileByIdentifier(dsn, token, accountId, identifier, sections = []) {
        const params = new URLSearchParams();
        params.append('accountId', accountId);
        sections.forEach(s => params.append('sections', s));

        const response = await api.get(`/profile/${identifier}`, {
            params,
            headers: this.getHeaders(dsn, token)
        });
        return response.data;
    },

    async getPosts(dsn, token, accountId, identifier = 'me', limit = 10) {
        const response = await api.get('/posts', {
            params: { accountId, identifier, limit },
            headers: this.getHeaders(dsn, token)
        });
        return response.data;
    },

    async performSearch(dsn, token, accountId, criteria) {
        const response = await api.post('/search', criteria, {
            params: { accountId },
            headers: this.getHeaders(dsn, token)
        });
        return response.data;
    },

    async getChats(dsn, token, accountId, options = {}) {
        const response = await api.get('/chats', {
            params: { accountId, ...options },
            headers: this.getHeaders(dsn, token)
        });
        return response.data;
    },

    async getChatMessages(dsn, token, chatId, options = {}) {
        const response = await api.get(`/chats/${chatId}/messages`, {
            params: { ...options },
            headers: this.getHeaders(dsn, token)
        });
        return response.data;
    },

    async getRelations(dsn, token, accountId, options = {}) {
        const response = await api.get('/relations', {
            params: { accountId, ...options },
            headers: this.getHeaders(dsn, token)
        });
        return response.data;
    }
};
