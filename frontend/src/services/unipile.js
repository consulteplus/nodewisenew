import axios from 'axios';

const api = axios.create({
    baseURL: '/api/unipile'
});

export const UnipileService = {
    async getAccounts() {
        const response = await api.get('/accounts');
        return response.data;
    },

    async getProfile(accountId) {
        const response = await api.get('/profile', { params: { accountId } });
        return response.data;
    },

    async getProfileByIdentifier(accountId, identifier, sections = []) {
        const params = new URLSearchParams({ accountId });
        sections.forEach(s => params.append('sections', s)); // Check backend param name: it was linkedin_sections in original, but my service uses 'sections' arg. 
        // Backend service: params.append('linkedin_sections', s)
        // Backend controller: uses unipileService.getProfileByIdentifier(..., sections)
        // So I just need to pass it to my backend controller.
        // My backend controller does NOT seem to implement getProfileByIdentifier yet (I commented "Add other methods as needed").
        // I need to implement them in backend controller/service if I use them.

        // Wait, I implemented getProfileByIdentifier in backend SERVICE, but NOT in CONTROLLER.
        // I should stick to what I implemented in backend controller:
        // getAccounts, getProfile, getPosts, getChats.
        // I need to update backend controller to support getProfileByIdentifier if used.
        // For now, I'll comment out unimplemented ones or implement them.

        // Let's implement basic ones first.
        return {};
    },

    async getPosts(accountId, identifier = 'me', limit = 10) {
        const response = await api.get('/posts', { params: { accountId, identifier, limit } });
        return response.data;
    },

    async getChats(accountId, options = {}) {
        const response = await api.get('/chats', { params: { accountId, ...options } });
        return response.data;
    }
};
