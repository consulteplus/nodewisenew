const inboundData = require('../data/inbound_v2.json');
const outboundData = require('../data/outbound_v2.json');
const strategyData = require('../data/strategy_v2.json');
const accountsData = require('../data/accounts.json');

// Standard Strategy Sequence (5-Step)
const standardSequence = [
    { id: 1, type: 'visit', delay: 'Dia 1', label: 'Visitar Perfil' },
    { id: 2, type: 'like', delay: 'Dia 2', label: 'Curtir Último Post' },
    { id: 3, type: 'comment', delay: 'Dia 3', body: 'Gere um comentário contextual elogiando o ponto principal do post.', label: 'Comentar' },
    { id: 4, type: 'connect', delay: 'Dia 4', body: 'Olá {{nome}}, vi seu post sobre IA e achei muito interessante. Gostaria de conectar!', label: 'Enviar Pedido de Conexão' },
    { id: 5, type: 'message', delay: 'Dia 5', subject: 'Follow-up', body: 'Olá {{nome}},\n\nObrigado por conectar! Vi que você trabalha na {{empresa}}...\n\nComo vocês estão lidando com automação de prospecção?', label: 'Mensagem de Follow-up', waitForConnection: true }
];

class StrategyService {
    constructor() {
        // In a real app, this would be a database connection.
        // For now, we use the in-memory loaded JSONs.
        this.inbound = inboundData;
        this.outbound = outboundData;
        this.strategy = strategyData;
        this.accounts = accountsData;

        this.applyBusinessLogic();
    }

    applyBusinessLogic() {
        // Ensure structure
        if (!this.strategy.funnel) {
            this.strategy.funnel = {
                inboundTouch: 0,
                outboundTouch: 0,
                overlapped: 0,
                meetingsBooked: 0
            };
        }
        if (!this.strategy.timeline) this.strategy.timeline = [];
        if (!this.strategy.history) this.strategy.history = [];

        // Business Logic from store.js: Inject Sequence if Strategy has Outbound
        const hasOutboundStrategy = this.strategy.timeline.some(item => item.type === 'outbound');

        if (hasOutboundStrategy) {
            if (!this.outbound.sequencesList.find(s => s.id === 'strategy-generated-v2')) {
                this.outbound.sequencesList.unshift({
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

        // Business Logic from store.js: Sync Strategy Inbound Items to Posts
        const strategyInboundPosts = this.strategy.timeline.filter(item => item.type === 'inbound');

        strategyInboundPosts.forEach(item => {
            const newId = `strategy-post-${item.id}`;
            const exists = this.inbound.posts.scheduled.find(p => p.id === newId) ||
                this.inbound.posts.published.find(p => p.id === newId);

            if (!exists) {
                this.inbound.posts.scheduled.push({
                    id: newId,
                    content: item.action.replace(/^Post:\s*/, '').replace(/^['"]|['"]$/g, ''),
                    date: item.day,
                    format: 'Texto + Imagem',
                    approvalStatus: 'pending',
                    likes: 0,
                    comments: 0,
                    views: 0,
                    fromStrategy: true
                });
            }
        });
    }

    getDashboardData() {
        return {
            inbound: this.inbound,
            outbound: this.outbound,
            strategy: this.strategy,
            accounts: this.accounts
        };
    }

    generatePostsFromTopics(generatedTopics) {
        if (generatedTopics.length > 0) {
            const today = new Date();

            generatedTopics.forEach(topic => {
                if (topic.hasContent) {
                    const postDate = new Date(today);
                    const offset = topic.dayOffset || topic.day;
                    postDate.setDate(today.getDate() + offset);

                    const isoDate = postDate.toISOString().split('T')[0];
                    const newId = `pipeline-topic-${offset}-${Date.now()}`;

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
        return this.inbound.posts.scheduled;
    }
}

module.exports = new StrategyService();
