import { reactive, computed } from 'vue'
import axios from 'axios'
import {
    LayoutDashboard,
    FileText,
    BarChart3,
    MessageSquare,
    Users,
    Mail,
    Database,
    Calendar,
    Map,
    Settings,
    Terminal
} from 'lucide-vue-next'

export const store = reactive({
    activeModule: 'strategy',
    activeSubTab: 'overview',
    selectedAccountId: null,
    user: null, // Start with no user

    // Data State
    accounts: [],
    inbound: {
        posts: { scheduled: [], published: [] },
        analytics: {},
        metrics: { reach: { value: 0 }, visits: { value: 0 } },
        ssi: { current: 0 },
        trendingNews: []
    },
    outbound: { sequencesList: [], leads: [] },
    strategy: {
        timeline: [],
        funnel: {
            inboundTouch: 0,
            outboundTouch: 0,
            overlapped: 0,
            meetingsBooked: 0
        },
        history: []
    },

    pipeline: {
        setupCompleted: false,
        currentStep: 1,
        formData: {
            companyName: '',
            productDescription: '',
            idealCustomer: '',
            websiteUrl: '',
            competitorsUrl: '',
            competitorWebsite: '',
            segmentationRole: 'CEO, Diretor Comercial, Founder',
            segmentationLocation: 'Brasil',
            segmentationCompanySize: '11-50 funcionários',
            tone: 'Relacional',
            frequency: 3
        },
        simulationState: {
            logs: [],
            stats: {
                connections: 0,
                replies: 0
            }
        }
    },

    settings: {},

    async init() {
        try {
            // Fetch Dashboard Data (Mock or Real)
            // Ideally should depend on selectedAccountId
            const dashboardRes = await axios.get('/api/strategy/dashboard');
            const data = dashboardRes.data;

            this.inbound = data.inbound || { posts: { scheduled: [], published: [] }, analytics: {} };
            this.outbound = data.outbound || { sequencesList: [], leads: [] };
            this.strategy = data.strategy || { timeline: [], funnel: {}, history: [] };

            // Only use mock accounts if we DON'T have a real user session or if real fetch failed
            if (!this.user && (!this.accounts || this.accounts.length === 0)) {
                this.accounts = data.accounts || [];
            }

            // Sync selectedAccountId
            if (this.accounts.length > 0 && !this.selectedAccountId) {
                this.selectedAccountId = this.accounts[0].id;
            }

            // If we have a user and account, but the fetched data (mock) is keyed to IDs 1, 2, etc.
            // We need to decide: Do we show empty state or Map mock data to current account?
            // For now, let's Map mock data to the current account so the user sees something (Demo Experience)
            // UNLESS we want a clean state. Given "pages not loading", let's ensure we at least have structure.

            // Safe merge for strategy to avoid undefined funnel
            if (data.strategy) {
                this.strategy = { ...this.strategy, ...data.strategy };
            }

            this.ensureDefaultSettings();

        } catch (error) {
            console.error('Failed to initialize store:', error);
        }
    },

    ensureDefaultSettings() {
        if (!this.settings) this.settings = {};

        // Ensure WhatsApp Config
        if (!this.settings.whatsapp) {
            this.settings.whatsapp = {
                connected: false,
                number: null
            }
        }
        if (!this.settings.whatsappValues) {
            this.settings.whatsappValues = {
                leads: { label: 'Novos Leads Quentes', description: 'Receba um alerta quando um lead responder positivamente.', enabled: true },
                campaigns: { label: 'Fim de Campanha', description: 'Notificar quando uma sequência for finalizada.', enabled: false },
                goals: { label: 'Meta Semanal Atingida', description: 'Comemore quando suas metas de conexão forem batidas.', enabled: true },
                system: { label: 'Alertas do Sistema', description: 'Erros de integração ou desconexões.', enabled: true }
            }
        }

        // Ensure Lead Scoring config exists
        if (!this.settings.leadScoring) {
            this.settings.leadScoring = {
                like: 1,
                comment: 3,
                connection: 10,
                reply: 15,
                emailOpen: 1,
                emailClick: 5
            }
        }

        // Ensure LinkedIn data exists (for HMR/updates)
        if (!this.settings.linkedinData) {
            this.settings.linkedinData = {
                account: {
                    name: 'Alex Morgan',
                    headline: 'Growth Lead @ NodeWise | Helping B2B companies scale with AI',
                    avatar: 'https://i.pravatar.cc/150?u=0',
                    connections: '5,420'
                },
                plan: {
                    type: 'Sales Navigator',
                    inmails: 42,
                    renewalDate: '15/03/2026'
                },
                limits: {
                    invites: { current: 85, max: 100 },
                    messages: { current: 32, max: 50 },
                    resetIn: 3
                }
            }
        }

        // Unipile Credentials - Now fetched from backend env (but settings might store them strictly for UI display logic if needed, 
        // though implementation_plan said we remove them. They are in .env now. 
        // We will remove them from here to avoid exposing.)
        // But if UI needs to show "Connected", we might check a status endpoint.
    },

    // Actions
    async setSession(session) {
        if (session) {
            // Set Headers for backend calls
            axios.defaults.headers.common['Authorization'] = `Bearer ${session.access_token}`;

            // Basic user info from Auth
            const userData = session.user || {};
            const meta = userData.user_metadata || {};
            this.user = {
                id: userData.id,
                email: userData.email,
                name: meta.name || (userData.email ? userData.email.split('@')[0] : 'User'),
                avatar: meta.avatar_url,
                role: 'Member' // Default, updated from API
            }

            // Load extended profile and accounts
            await this.fetchUserAccounts()
            await this.fetchPersistenceData() // Fetch persistence data after user is set
        } else {
            // Clear headers
            delete axios.defaults.headers.common['Authorization'];
            this.user = null
            this.accounts = []
        }
    },

    async fetchUserAccounts() {
        if (!this.user) return;

        try {
            // Get Accounts linked to user
            // We can add a specialized endpoint or query supabase directly if we expose tables
            // For now, let's try to get from a new endpoint we should create, or just mock if endpoint missing
            // Ideally: GET /api/auth/me should return user + accounts

            // Temporary: Use Supabase client directly in store (frontend-side) to fetch accounts
            const { supabase } = await import('./services/supabase')

            const { data: accountUsers, error } = await supabase
                .from('account_users')
                .select('role, account:accounts(id, name, company_size, industry)')
                .eq('user_id', this.user.id)

            if (!error && accountUsers) {
                this.accounts = accountUsers.map(au => ({
                    id: au.account.id,
                    name: au.account.name,
                    role: au.role,
                    industry: au.account.industry,
                    size: au.account.company_size,
                    avatar: null // accounts table doesn't have avatar yet
                }))

                if (this.accounts.length > 0 && !this.selectedAccountId) {
                    this.selectedAccountId = this.accounts[0].id
                }

                // Update user role based on selected account
                const currentRel = accountUsers.find(au => au.account.id === this.selectedAccountId)
                if (currentRel) this.user.role = currentRel.role
            }

        } catch (e) {
            console.error('Failed to fetch user accounts', e)
        }
    },

    async fetchPersistenceData() {
        if (!this.user) return; // Only fetch if user is logged in
        try {
            const [strategyRes, prefsRes] = await Promise.all([
                axios.get('/api/persistence/strategy-state'),
                axios.get('/api/persistence/user-preferences')
            ]);

            if (strategyRes.data && Object.keys(strategyRes.data).length > 0) {
                this.pipeline = { ...this.pipeline, ...strategyRes.data };
            }

            if (prefsRes.data && Object.keys(prefsRes.data).length > 0) {
                this.settings = { ...this.settings, ...prefsRes.data };
            }
        } catch (err) {
            console.warn('Persistence fetch failed, using defaults', err);
        }
    },

    setModule(module) {
        this.activeModule = module
        // Default to first item in menuConfig for that module, or 'overview'
        const menu = menuConfig[module]
        if (menu && menu.length > 0) {
            this.activeSubTab = menu[0].id
        } else {
            this.activeSubTab = 'overview'
        }
    },

    async saveState() {
        if (!this.user) return; // Don't save if not logged in
        try {
            await Promise.all([
                axios.post('/api/persistence/strategy-state', this.pipeline),
                axios.post('/api/persistence/user-preferences', this.settings)
            ]);
        } catch (error) {
            console.error('Failed to save state:', error);
        }
    },

    setPipelineStep(step) {
        this.pipeline.currentStep = step
        this.saveState()
    },

    async completeSetup(generatedTopics = []) {
        if (generatedTopics.length > 0) {
            try {
                const res = await axios.post('/api/strategy/generate-posts', { topics: generatedTopics });
                if (res.data.success && res.data.posts) {
                    this.inbound.posts.scheduled = res.data.posts;
                }
            } catch (err) {
                console.error('Failed to generate posts', err);
            }
        }

        this.pipeline.setupCompleted = true
        this.saveState()
    },

    updateFormData(data) {
        this.pipeline.formData = { ...this.pipeline.formData, ...data }
        this.saveState()
    },

    async resetPipeline() {
        this.pipeline.setupCompleted = false
        this.pipeline.currentStep = 1
        this.pipeline.formData = {
            companyName: '',
            productDescription: '',
            idealCustomer: '',
            websiteUrl: '',
            competitorsUrl: '',
            competitorWebsite: '',
            segmentationRole: 'CEO, Diretor Comercial, Founder',
            segmentationLocation: 'Brasil',
            segmentationCompanySize: '11-50 funcionários',
            tone: 'Relacional',
            frequency: 3
        }

        // Clear generated data locally - ideally call backend API to reset
        this.inbound.posts.scheduled = []
        this.outbound.sequencesList = this.outbound.sequencesList.filter(s => s.id !== 'strategy-generated-v2')

        await this.saveState()
        this.setModule('strategy')
        this.setSubTab('setup')
    },

    setSubTab(tab) {
        this.activeSubTab = tab
    },

    setAccount(accountId) {
        this.selectedAccountId = accountId;
        console.log(`Switched to account: ${accountId}`)
    },

    connectWhatsApp(number) {
        this.settings.whatsapp.connected = true
        this.settings.whatsapp.number = number
        this.saveState()
    },

    disconnectWhatsApp() {
        this.settings.whatsapp.connected = false
        this.settings.whatsapp.number = null
        this.saveState()
    },

    toggleWhatsAppNotification(key) {
        if (this.settings.whatsappValues[key]) {
            this.settings.whatsappValues[key].enabled = !this.settings.whatsappValues[key].enabled
            this.saveState()
        }
    }
})

export const currentAccount = computed(() => {
    let baseAccount = {};
    if (store.accounts && store.accounts.length > 0) {
        baseAccount = store.accounts.find(a => a.id === store.selectedAccountId) || store.accounts[0];
    }

    // Override with Unipile Data if available
    // We check for linkedinData.account presence. unipileConnected flag is helpful but data is source of truth.
    if (store.settings?.linkedinData?.account) {
        return {
            ...baseAccount,
            id: baseAccount.id || 'linkedin-connected',
            name: store.settings.linkedinData.account.name,
            avatar: store.settings.linkedinData.account.avatar,
            headline: store.settings.linkedinData.account.headline,
            // Map plan info if available from Unipile (or keep mock)
            plan: store.settings.linkedinData.plan?.type || baseAccount.plan || 'Free'
        }
    }

    return baseAccount
})

export const menuConfig = {
    inbound: [
        { id: 'overview', label: 'Monitor', icon: LayoutDashboard },
        { id: 'posts', label: 'Posts & Conteúdo', icon: FileText },
        { id: 'analytics', label: 'Métricas do Perfil', icon: BarChart3 },
    ],
    outbound: [
        { id: 'overview', label: 'Monitor', icon: LayoutDashboard },
        { id: 'sequences', label: 'Sequências', icon: Mail },
        { id: 'leads', label: 'Leads', icon: Users },
    ],
    strategy: [
        { id: 'overview', label: 'Monitor', icon: Map },
        { id: 'planning', label: 'Planejamento', icon: Calendar },
        { id: 'setup', label: 'Personalização', icon: Settings },
    ],
    pipeline: [
        { id: 'overview', label: 'Central de Comando', icon: LayoutDashboard },
        { id: 'leads', label: 'Leads em Tempo Real', icon: Users },
        { id: 'settings', label: 'Configuração da IA', icon: Database }
    ],
    inbox: [
        { id: 'all', label: 'Todas as Mensagens', icon: MessageSquare }
    ],
    settings: [
        { id: 'crm', label: 'Integração CRM', icon: Database },
        { id: 'whatsapp', label: 'Notificações WhatsApp', icon: MessageSquare },
        { id: 'linkedin', label: 'Conta LinkedIn', icon: Users },
        { id: 'scoring', label: 'Lead Scoring', icon: BarChart3 }
    ]
}
