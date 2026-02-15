const supabase = require('./supabaseClient');

class PersistenceService {
    // Pipeline/Wizard Methods
    async getPipeline(userId) {
        const { data, error } = await supabase
            .from('strategy_wizard_state')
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
            .from('strategy_wizard_state')
            .upsert({ user_id: userId, content, updated_at: new Date() }, { onConflict: 'user_id' })
            .select();

        if (error) throw error;
        return data;
    }

    // Settings/Preferences Methods
    async getSettings(userId) {
        const { data, error } = await supabase
            .from('user_preferences')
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
            .from('user_preferences')
            .upsert({ user_id: userId, content, updated_at: new Date() }, { onConflict: 'user_id' })
            .select();

        if (error) throw error;
        return data;
    }
}

module.exports = new PersistenceService();
