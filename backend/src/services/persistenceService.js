const supabase = require('./supabaseClient');

class PersistenceService {
    // Pipeline Methods
    async getPipeline(userId) {
        const { data, error } = await supabase
            .from('pipeline')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 is 'Row not found'
            throw error;
        }
        return data ? data.content : null;
    }

    async savePipeline(userId, content) {
        const { data, error } = await supabase
            .from('pipeline')
            .upsert({ user_id: userId, content, updated_at: new Date() }, { onConflict: 'user_id' })
            .select();

        if (error) throw error;
        return data;
    }

    // Settings Methods
    async getSettings(userId) {
        const { data, error } = await supabase
            .from('settings')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') {
            throw error;
        }
        return data ? data.content : null;
    }

    async saveSettings(userId, content) {
        const { data, error } = await supabase
            .from('settings')
            .upsert({ user_id: userId, content, updated_at: new Date() }, { onConflict: 'user_id' })
            .select();

        if (error) throw error;
        return data;
    }
}

module.exports = new PersistenceService();
