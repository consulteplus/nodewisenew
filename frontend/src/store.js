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
    user: {
        name: 'Alex Morgan',
        role: 'Growth Lead',
        avatar: 'https://i.pravatar.cc/150?u=0'
    },

    // Data State
    accounts: [],
    inbound: { posts: { scheduled: [], published: [] }, analytics: {} },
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
            // Fetch Dashboard Data
            const dashboardRes = await axios.get('/api/strategy/dashboard');
            const data = dashboardRes.data;

            this.accounts = data.accounts || [];
            this.inbound = data.inbound || this.inbound;
            this.outbound = data.outbound || this.outbound;
            this.strategy = data.strategy || this.strategy;

            if (this.accounts.length > 0 && !this.selectedAccountId) {
                this.selectedAccountId = this.accounts[0].id;
            }

            // Safe merge for strategy to avoid undefined funnel
            if (data.strategy) {
                this.strategy = { ...this.strategy, ...data.strategy };
            }

            // Fetch Persistence Data
            try {
                const [pipelineRes, settingsRes] = await Promise.all([
                    axios.get('/api/persistence/pipeline'),
                    axios.get('/api/persistence/settings')
                ]);

                if (pipelineRes.data && Object.keys(pipelineRes.data).length > 0) {
                    this.pipeline = { ...this.pipeline, ...pipelineRes.data };
                }

                if (settingsRes.data && Object.keys(settingsRes.data).length > 0) {
                    this.settings = settingsRes.data;
                }
            } catch (err) {
                console.warn('Persistence fetch failed, using defaults', err);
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
        try {
            await Promise.all([
                axios.post('/api/persistence/pipeline', this.pipeline),
                axios.post('/api/persistence/settings', this.settings)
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
    if (!store.accounts || store.accounts.length === 0) return {};
    const baseAccount = store.accounts.find(a => a.id === store.selectedAccountId) || store.accounts[0]

    // Override with Unipile Data if connected
    if (store.settings?.unipileConnected && store.settings?.linkedinData?.account) {
        return {
            ...baseAccount,
            name: store.settings.linkedinData.account.name,
            avatar: store.settings.linkedinData.account.avatar,
            headline: store.settings.linkedinData.account.headline,
            // Map plan info if available from Unipile (or keep mock)
            plan: store.settings.linkedinData.plan?.type || baseAccount.plan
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
