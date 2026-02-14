export const mockPipelineData = {
    // Contexto da Tela 1 & 2
    userProfile: {
        name: 'Lucas Silva',
        role: 'CEO',
        company: 'TechSolution',
        avatar: 'https://i.pravatar.cc/150?u=lucas@techsolution.com'
    },

    // Tela 4: Empresas Alvo (ABM)
    targetCompanies: [
        { id: 1, name: 'Nubank', logo: 'https://logo.clearbit.com/nubank.com.br', matchScore: 98 },
        { id: 2, name: 'Itaú Unibanco', logo: 'https://logo.clearbit.com/itau.com.br', matchScore: 95 },
        { id: 3, name: 'XP Inc.', logo: 'https://logo.clearbit.com/xpinc.com', matchScore: 92 },
        { id: 4, name: 'Mercado Livre', logo: 'https://logo.clearbit.com/mercadolivre.com.br', matchScore: 89 },
        { id: 5, name: 'Totvs', logo: 'https://logo.clearbit.com/totvs.com', matchScore: 85 }
    ],

    // Tela 8: Leads (50 itens simulados, mostrando subconjunto aqui)
    leads: [
        { id: 1, name: 'Roberto Almeida', role: 'CTO', company: 'Nubank', avatar: 'https://i.pravatar.cc/150?u=1', email: 'roberto.almeida@nubank.com.br', phone: '(11) 99876-1234', status: 'Conectado', lastActivity: 'Respondeu sua mensagem', score: 85, interactions: { likes: 5, comments: 2, replies: 3, connection: true } },
        { id: 2, name: 'Fernanda Costa', role: 'Head de Inovação', company: 'Itaú Unibanco', avatar: 'https://i.pravatar.cc/150?u=2', email: 'fernanda.costa@itau-unibanco.com.br', phone: '(11) 98765-4321', status: 'Pendente', lastActivity: 'Visualizou seu perfil', score: 15, interactions: { likes: 2, comments: 0, replies: 0, connection: false } },
        { id: 3, name: 'Carlos Eduardo', role: 'Diretor de TI', company: 'XP Inc.', avatar: 'https://i.pravatar.cc/150?u=3', email: 'carlos.eduardo@xpinc.com', phone: '(11) 91234-5678', status: 'Conectado', lastActivity: 'Curtiu seu post', score: 45, interactions: { likes: 8, comments: 1, replies: 0, connection: true } },
        { id: 4, name: 'Juliana Mendes', role: 'Gerente de Produto', company: 'Mercado Livre', avatar: 'https://i.pravatar.cc/150?u=4', email: 'juliana.mendes@mercadolivre.com', phone: '(11) 92345-6789', status: 'Novo', lastActivity: '-', score: 0, interactions: { likes: 0, comments: 0, replies: 0, connection: false } },
        { id: 5, name: 'Ricardo Oliveira', role: 'Founder', company: 'Startup Brasil', avatar: 'https://i.pravatar.cc/150?u=5', email: 'ricardo@startupbrasil.com.br', phone: '(11) 93456-7890', status: 'Interessado', lastActivity: 'Visitou seu site', score: 25, interactions: { likes: 3, comments: 0, replies: 0, connection: false } },
        { id: 6, name: 'Patrícia Lima', role: 'VP de Vendas', company: 'Totvs', avatar: 'https://i.pravatar.cc/150?u=6', email: 'patricia.lima@totvs.com.br', phone: '(11) 94567-8901', status: 'Conectado', lastActivity: 'Enviou mensagem', score: 70, interactions: { likes: 4, comments: 2, replies: 1, connection: true } },
        { id: 7, name: 'Marcelo Santos', role: 'Diretor Comercial', company: 'Stone', avatar: 'https://i.pravatar.cc/150?u=7', email: 'marcelo.santos@stone.com.br', phone: '(11) 95678-9012', status: 'Pendente', lastActivity: '-', score: 5, interactions: { likes: 0, comments: 0, replies: 0, connection: false } },
        { id: 8, name: 'Camila Rocha', role: 'Head de Marketing', company: 'iFood', avatar: 'https://i.pravatar.cc/150?u=8', email: 'camila.rocha@ifood.com.br', phone: '(11) 96789-0123', status: 'Conectado', lastActivity: 'Comentou no post', score: 55, interactions: { likes: 6, comments: 3, replies: 0, connection: true } },
        { id: 9, name: 'Gustavo Pereira', role: 'CEO', company: 'Loggi', avatar: 'https://i.pravatar.cc/150?u=9', email: 'gustavo.pereira@loggi.com', phone: '(11) 97890-1234', status: 'Novo', lastActivity: '-', score: 2, interactions: { likes: 2, comments: 0, replies: 0, connection: false } },
        { id: 10, name: 'Beatriz Silva', role: 'CFO', company: 'Creditas', avatar: 'https://i.pravatar.cc/150?u=10', email: 'beatriz.silva@creditas.com.br', phone: '(11) 98901-2345', status: 'Interessado', lastActivity: 'Visualizou perfil', score: 35, interactions: { likes: 4, comments: 1, replies: 0, connection: false } }
    ],

    // Tela 7: Modelos de Post (Biblioteca)
    postTemplates: [
        {
            id: 1,
            title: 'Inovação em 2026',
            text: 'A inteligência artificial não é mais o futuro, é o presente. Empresas que não se adaptarem agora, ficarão para trás. Como sua empresa está lidando com essa transformação?',
            image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800'
        },
        {
            id: 2,
            title: 'Liderança Moderna',
            text: 'Liderar não é apenas dar ordens, é inspirar. A nova geração de talentos busca propósito acima de tudo. Você está pronto para liderar nesse novo cenário?',
            image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=800'
        },
        {
            id: 3,
            title: 'Eficiência Operacional',
            text: 'Reduzir custos sem perder qualidade é o grande desafio do ano. Automação inteligente pode ser a chave. Vamos conversar sobre isso?',
            image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800'
        }
    ]
}
