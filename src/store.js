import { reactive, computed } from 'vue'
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
    ClipboardList,
    Settings,
    Terminal
} from 'lucide-vue-next'

import inboundData from './data/inbound_v2.json'
import outboundData from './data/outbound_v2.json'
import strategyData from './data/strategy_v2.json'
import accountsData from './data/accounts.json'

// Standard Strategy Sequence (5-Step)
const standardSequence = [
    { id: 1, type: 'visit', delay: 'Dia 1', label: 'Visitar Perfil' },
    { id: 2, type: 'like', delay: 'Dia 2', label: 'Curtir Último Post' },
    { id: 3, type: 'comment', delay: 'Dia 3', body: 'Gere um comentário contextual elogiando o ponto principal do post.', label: 'Comentar' },
    { id: 4, type: 'connect', delay: 'Dia 4', body: 'Olá {{nome}}, vi seu post sobre IA e achei muito interessante. Gostaria de conectar!', label: 'Enviar Pedido de Conexão' },
    { id: 5, type: 'message', delay: 'Dia 5', subject: 'Follow-up', body: 'Olá {{nome}},\n\nObrigado por conectar! Vi que você trabalha na {{empresa}}...\n\nComo vocês estão lidando com automação de prospecção?', label: 'Mensagem de Follow-up', waitForConnection: true }
];

// Determine if we should inject this (mock logic: always inject if strategy has outbound items)
const hasOutboundStrategy = strategyData.timeline.some(item => item.type === 'outbound');

if (hasOutboundStrategy) {
    // Check if duplicate to avoid issues in dev HMR
    if (!outboundData.sequencesList.find(s => s.id === 'strategy-generated-v2')) {
        outboundData.sequencesList.unshift({
            id: 'strategy-generated-v2',
            name: 'Fluxo da Estratégia Semanal (Padrão)',
            status: 'active',
            steps: standardSequence.length,
            stepsList: standardSequence,
            activeLeads: 12,
            openRate: 0,
            replyRate: 0,
            lastActivity: 'Sincronizado agora'
        });
    }
}

// Sync Strategy Inbound Items to Posts
const strategyInboundPosts = strategyData.timeline.filter(item => item.type === 'inbound');

strategyInboundPosts.forEach(item => {
    // Generate a deterministic ID
    const newId = `strategy-post-${item.id}`;

    // Check if already exists to avoid duplicates
    const exists = inboundData.posts.scheduled.find(p => p.id === newId) ||
        inboundData.posts.published.find(p => p.id === newId);

    if (!exists) {
        // Create new post from strategy item
        inboundData.posts.scheduled.push({
            id: newId,
            content: item.action.replace(/^Post:\s*/, '').replace(/^['"]|['"]$/g, ''), // Remove "Post: " prefix and quotes
            date: item.day,
            format: 'Texto + Imagem', // Default
            approvalStatus: 'pending',
            likes: 0,
            comments: 0,
            views: 0,
            fromStrategy: true // Flag to identify origin
        });
    }
});

export const store = reactive({
    activeModule: 'strategy',
    activeSubTab: 'overview',
    selectedAccountId: accountsData[0].id,
    user: {
        name: 'Alex Morgan',
        role: 'Growth Lead',
        avatar: 'https://i.pravatar.cc/150?u=0'
    },

    // Data State
    accounts: accountsData,
    inbound: inboundData,
    outbound: outboundData,
    strategy: strategyData,

    pipeline: JSON.parse(localStorage.getItem('nodewise_pipeline')) || {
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

    saveState() {
        localStorage.setItem('nodewise_pipeline', JSON.stringify(this.pipeline))
        localStorage.setItem('nodewise_settings', JSON.stringify(this.settings))
    },

    setPipelineStep(step) {
        this.pipeline.currentStep = step
        this.saveState()
    },

    completeSetup(generatedTopics = []) {
        if (generatedTopics.length > 0) {
            const today = new Date();

            generatedTopics.forEach(topic => {
                if (topic.hasContent) {
                    const postDate = new Date(today);
                    // Use dayOffset if available, fallback to day (handle legacy)
                    const offset = topic.dayOffset || topic.day;
                    postDate.setDate(today.getDate() + offset);

                    // Use ISO Date for robustness
                    const isoDate = postDate.toISOString().split('T')[0];

                    const newId = `pipeline-topic-${offset}-${Date.now()}`;

                    // Add to scheduled posts
                    this.inbound.posts.scheduled.push({
                        id: newId,
                        content: `[Rascunho] ${topic.title}`,
                        date: isoDate,
                        format: 'Texto + Imagem',
                        approvalStatus: 'pending',
                        likes: 0,
                        comments: 0,
                        views: 0
                    });
                }
            });
        }

        this.pipeline.setupCompleted = true
        this.saveState()
    },

    updateFormData(data) {
        this.pipeline.formData = { ...this.pipeline.formData, ...data }
        this.saveState()
    },

    resetPipeline() {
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

        // Clear generated data
        this.inbound.posts.scheduled = []
        this.outbound.sequencesList = this.outbound.sequencesList.filter(s => s.id !== 'strategy-generated-v2')

        this.saveState()
        this.saveState()
        this.setModule('strategy')
        this.setSubTab('setup')
    },

    setSubTab(tab) {
        this.activeSubTab = tab
    },

    setAccount(accountId) {
        this.selectedAccountId = accountId
        // In a real app, this would trigger a data fetch
        console.log(`Switched to account: ${accountId}`)
    }
})

export const currentAccount = computed(() => {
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

// Initial Settings State
// Try to load from localStorage first
const savedSettings = JSON.parse(localStorage.getItem('nodewise_settings'));

if (savedSettings) {
    store.settings = savedSettings;
}

// If no settings or missing keys, initialize/merge defaults
if (!store.settings) {
    store.settings = {}
}

// Ensure WhatsApp Config
if (!store.settings.whatsapp) {
    store.settings.whatsapp = {
        connected: false,
        number: null
    }
}
if (!store.settings.whatsappValues) {
    store.settings.whatsappValues = {
        leads: { label: 'Novos Leads Quentes', description: 'Receba um alerta quando um lead responder positivamente.', enabled: true },
        campaigns: { label: 'Fim de Campanha', description: 'Notificar quando uma sequência for finalizada.', enabled: false },
        goals: { label: 'Meta Semanal Atingida', description: 'Comemore quando suas metas de conexão forem batidas.', enabled: true },
        system: { label: 'Alertas do Sistema', description: 'Erros de integração ou desconexões.', enabled: true }
    }
}

// Ensure Lead Scoring config exists
if (!store.settings.leadScoring) {
    store.settings.leadScoring = {
        like: 1,
        comment: 3,
        connection: 10,
        reply: 15,
        emailOpen: 1,
        emailClick: 5
    }
}

// Ensure LinkedIn data exists (for HMR/updates)
if (!store.settings.linkedinData) {
    store.settings.linkedinData = {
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

// Unipile Credentials (Hardcoded for Demo)
if (!store.settings.unipileToken) {
    store.settings.unipileToken = '20OENUOu.P8bTIS9A3ER9/r5XTHEmx6Zk/O4tjS73LdNEQaCx0mw=';
}
if (!store.settings.unipileDsn) {
    store.settings.unipileDsn = 'https://api22.unipile.com:15295/api/v1'; // Added protocol and version
}
if (!store.settings.unipileAccountId) {
    store.settings.unipileAccountId = '';
}

// Add Actions
store.connectWhatsApp = (number) => {
    store.settings.whatsapp.connected = true
    store.settings.whatsapp.number = number
    store.saveState()
}

store.disconnectWhatsApp = () => {
    store.settings.whatsapp.connected = false
    store.settings.whatsapp.number = null
    store.saveState()
}

store.toggleWhatsAppNotification = (key) => {
    if (store.settings.whatsappValues[key]) {
        store.settings.whatsappValues[key].enabled = !store.settings.whatsappValues[key].enabled
        store.saveState()
    }
}
