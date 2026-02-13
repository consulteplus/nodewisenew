<script setup>
import { ref, computed } from 'vue'
import { store } from '@/store'
import { mockPipelineData } from '@/data/mock_pipeline'
import { UnipileService } from '@/services/unipile'
import { Link, CheckCircle2, Users, ArrowRight, Check, ArrowLeft, AlertCircle, Briefcase, GraduationCap, Award, BookOpen, MessageSquare } from 'lucide-vue-next'

// State for LinkedIn source
const source = ref({
    id: 'linkedin',
    title: 'LinkedIn',
    icon: Link,
    connected: computed(() => store.settings?.unipileConnected || false),
    connecting: false,
    progress: 0,
    status: '',
    error: null,
    steps: [
      { p: 15, msg: 'Autenticando com Unipile...' },
      { p: 30, msg: 'Buscando conta LinkedIn...' },
      { p: 45, msg: 'Sincronizando perfil e conexões...' },
      { p: 60, msg: 'Baixando histórico de posts...' },
      { p: 75, msg: 'Mapeando relacionamentos...' },
      { p: 90, msg: 'Baixando mensagens do inbox...' },
      { p: 100, msg: 'Conexão estabelecida com sucesso!' }
    ]
})

// Use store data for display if connected, otherwise fallback to mock (though logic should prevent this)
const userProfile = computed(() => store.settings?.linkedinData?.account || mockPipelineData.userProfile)

const connectLinkedIn = async () => {
    source.value.connecting = true
    source.value.error = null
    source.value.progress = 5
    source.value.status = 'Iniciando conexão...'

    const dsn = store.settings?.unipileDsn
    const token = store.settings?.unipileToken

    if (!dsn || !token) {
        source.value.error = 'Configuração da API Unipile ausente. Verifique o store.js.'
        source.value.connecting = false
        return
    }

    try {
        // Step 1: Get Accounts
        source.value.status = 'Buscando contas conectadas...'
        source.value.progress = 15
        const accountsData = await UnipileService.getAccounts(dsn, token)
        const accountsList = accountsData.items || accountsData
        
        // Step 2: Find LinkedIn Account
        const linkedinAccount = accountsList.find(acc => acc.type === 'LINKEDIN')
        if (!linkedinAccount) throw new Error('Nenhuma conta LinkedIn encontrada no Unipile. Conecte uma conta no painel do Unipile primeiro.')
        
        store.settings.unipileAccountId = linkedinAccount.id
        source.value.status = `Conta encontrada: ${linkedinAccount.name}`
        source.value.progress = 30

        // Step 3: Get Profile Details (2-Step for Full Data)
        source.value.status = 'Baixando dados do perfil...'
        source.value.progress = 45
        
        // 3a. Get Basic Profile for Identifier
        const basicProfile = await UnipileService.getProfile(dsn, token, linkedinAccount.id)
        const identifier = basicProfile.id || basicProfile.provider_id || basicProfile.public_identifier
        
        // 3b. Fetch Sections Separately (Granular Fetching)
        const sectionsToFetch = [
            "experience", "education", "skills", "languages", 
            "certifications", "volunteering_experience", "projects", 
            "recommendations_received", "recommendations_given",
            "courses", "honors", "publications", "patents", "organizations"
        ]

        let fullProfile = { ...basicProfile }
        
        // Parallelize requests in chunks of 3 to speed up but respect rate limits
        const chunkSize = 3
        for (let i = 0; i < sectionsToFetch.length; i += chunkSize) {
            const chunk = sectionsToFetch.slice(i, i + chunkSize)
            
            // Update progress
            const progressStep = 45 + Math.floor((i / sectionsToFetch.length) * 15) // 45% to 60% range
            source.value.progress = progressStep
            source.value.status = `Sincronizando: ${chunk.join(', ')}...`

            if (identifier) {
                try {
                    // Fetch chunk of sections
                    const chunkData = await UnipileService.getProfileByIdentifier(dsn, token, linkedinAccount.id, identifier, chunk)
                    
                    // Merge results into fullProfile
                    fullProfile = { ...fullProfile, ...chunkData }
                } catch (e) {
                    console.warn(`Failed to fetch sections ${chunk.join(', ')}:`, e)
                }
            }
        }

        // Step 4: Get Posts (Last 10)
        source.value.status = 'Sincronizando postagens recentes...'
        source.value.progress = 60
        // Determine Identifier for posts
        const providerId = linkedinAccount.connection_params?.im?.id;
        const linkedInId = providerId || linkedinAccount.connection_params?.im?.publicIdentifier || 'me';
        
        let posts = []
        try {
            const postsData = await UnipileService.getPosts(dsn, token, linkedinAccount.id, linkedInId, 10)
            posts = postsData.items || postsData
        } catch (e) {
            console.warn('Failed to fetch posts:', e)
        }

        // Step 5: Get Relations (Limit 20)
        source.value.status = 'Mapeando rede de conexões...'
        source.value.progress = 75
        let relations = []
        try {
            const relationsData = await UnipileService.getRelations(dsn, token, linkedinAccount.id, { limit: 20 })
            relations = relationsData.items || relationsData
        } catch (e) {
             console.warn('Failed to fetch relations:', e)
        }

        // Step 6: Get Chats (Inbox)
        source.value.status = 'Baixando mensagens do inbox...'
        source.value.progress = 90
        let chats = []
        try {
            const chatsData = await UnipileService.getChats(dsn, token, linkedinAccount.id, { limit: 20 })
            chats = chatsData.items || chatsData
            console.log('Chats fetched:', chats.length)
        } catch (e) {
            console.warn('Failed to fetch chats:', e)
        }

        // Step 7: Save to Store
        source.value.status = 'Finalizando configuração...'
        source.value.progress = 100
        
        // Preserve existing plan/limits or use defaults if they don't exist
        const existingData = store.settings.linkedinData || {}
        const defaultPlan = { type: 'Basic', inmails: 0, renewalDate: new Date().toLocaleDateString() }
        const defaultLimits = { invites: { current: 0, max: 100 }, messages: { current: 0, max: 50 }, resetIn: 7 }

        store.settings.linkedinData = {
            ...existingData,
            account: {
                name: fullProfile.name || (fullProfile.first_name && fullProfile.last_name ? `${fullProfile.first_name} ${fullProfile.last_name}` : basicProfile.name) || linkedinAccount.name || 'Usuário',
                headline: fullProfile.headline || basicProfile.headline || linkedinAccount.username || 'Linked Account',
                avatar: fullProfile.profile_picture_url || fullProfile.avatar || basicProfile.profile_picture_url || 'https://cdn-icons-png.flaticon.com/512/174/174857.png',
                connections: fullProfile.connections_count || basicProfile.connections_count || 'N/A',
                id: linkedinAccount.id,
                providerId: providerId,
                 // Deep Data
                experience: fullProfile.work_experience || [],
                education: fullProfile.education || [],
                skills: fullProfile.skills || [],
                languages: fullProfile.languages || [],
                certifications: fullProfile.certifications || []
            },
            posts: posts,
            relations: relations,
            chats: chats, // Store the fetched chats
            lastSync: new Date().toISOString(),
            // Ensure plan/limits exist
            plan: existingData.plan || defaultPlan,
            limits: existingData.limits || defaultLimits
        }
        
        store.settings.unipileConnected = true
        store.saveState() 
        
        // Slight delay to show 100%
        setTimeout(() => {
            source.value.connecting = false
        }, 800)

    } catch (e) {
        console.error('LinkedIn Connection Error:', e)
        source.value.error = e.message
        source.value.connecting = false
        source.value.status = 'Erro na conexão'
    }
}

const handleNext = () => {
  store.setPipelineStep(3) // Next step is Website
}
</script>

<template>
  <div class="h-full flex flex-col pt-4 overflow-y-auto">
    <div class="text-center mb-6">
      <div class="inline-flex items-center justify-center p-3 bg-gray-100 text-gray-900 rounded-2xl mb-4">
        <Link class="w-8 h-8" />
      </div>
      <h2 class="text-2xl font-bold mb-2">Conectar LinkedIn</h2>
      <p class="text-gray-500">Conecte sua conta para acessar insights e automatizar.</p>
    </div>

    <div class="max-w-5xl mx-auto w-full flex-1 flex flex-col align-start pb-20">
      
      <!-- LinkedIn Section -->
      <div class="bg-white border boundary-gray-200 rounded-xl p-6 shadow-sm relative overflow-hidden w-full">
        <h3 class="font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Link class="w-4 h-4 text-gray-900" />
          Sua Conta
        </h3>

        <!-- Error State -->
        <div v-if="source.error" class="bg-gray-100 text-gray-900 p-3 rounded-lg text-xs mb-3 flex items-start gap-2 border border-gray-300">
            <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
            <span>{{ source.error }}</span>
        </div>

        <!-- Initial State -->
        <div v-if="!source.connecting && !source.connected">
          <button 
            @click="connectLinkedIn"
            class="w-full bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 font-medium"
          >
            <Link class="w-4 h-4" />
            Conectar LinkedIn (Obrigatório)
          </button>
           <div class="text-center mt-3">
               <span class="text-[10px] text-gray-400">Autenticação segura via OAuth 2.0</span>
            </div>
        </div>

        <!-- Connecting State -->
         <div v-if="source.connecting" class="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <div class="flex justify-between text-xs font-medium text-gray-600 mb-2">
              <span>{{ source.status }}</span>
              <span>{{ source.progress }}%</span>
            </div>
            <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                class="h-full bg-black transition-all duration-300 ease-out"
                :style="{ width: `${source.progress}%` }"
              ></div>
            </div>
         </div>

        <!-- Connected State -->
        <div v-if="source.connected" class="space-y-6 animate-fade-in">
            <!-- Profile Header -->
            <div class="bg-gray-50 border border-gray-200 rounded-xl p-6 flex gap-6 items-center">
                <div class="relative">
                  <img :src="userProfile.avatar" class="w-20 h-20 rounded-full border-4 border-white shadow-sm object-cover" />
                  <div class="absolute -bottom-1 -right-1 bg-black text-white rounded-full p-1 border-2 border-white">
                    <Check class="w-3 h-3" />
                  </div>
                </div>
                <div class="overflow-hidden flex-1">
                  <div class="font-bold text-xl text-gray-900 truncate">{{ userProfile.name }}</div>
                  <div class="text-sm text-gray-500 truncate mb-2">{{ userProfile.headline }}</div>
                  <div class="flex gap-4">
                      <div class="text-xs text-gray-900 font-medium flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full border border-gray-200">
                        <CheckCircle2 class="w-3 h-3" />
                        Sincronizado
                      </div>
                      <div class="text-xs text-gray-500 font-medium flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full border border-gray-200">
                        <Users class="w-3 h-3" />
                        {{ userProfile.connections }} conexões
                      </div>
                  </div>
                </div>
            </div>

            <!-- Simplified Data Summary -->
            <div class="bg-white border boundary-gray-200 rounded-xl overflow-hidden text-sm">
                <div class="bg-gray-50 px-6 py-3 border-b border-gray-100 font-bold text-xs text-gray-500 uppercase tracking-wider">
                    <span>Dados Capturados</span>
                </div>
                
                <div class="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <!-- Experience Count -->
                    <div v-if="userProfile.experience && userProfile.experience.length > 0" class="text-center p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <Briefcase class="w-5 h-5 text-gray-400 mx-auto mb-2" />
                        <div class="text-2xl font-bold text-gray-900">{{ userProfile.experience.length }}</div>
                        <div class="text-xs text-gray-500 mt-1">Experiências</div>
                    </div>
                    
                    <!-- Education Count -->
                    <div v-if="userProfile.education && userProfile.education.length > 0" class="text-center p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <GraduationCap class="w-5 h-5 text-gray-400 mx-auto mb-2" />
                        <div class="text-2xl font-bold text-gray-900">{{ userProfile.education.length }}</div>
                        <div class="text-xs text-gray-500 mt-1">Formações</div>
                    </div>
                    
                    <!-- Skills Count -->
                    <div v-if="userProfile.skills && userProfile.skills.length > 0" class="text-center p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <Award class="w-5 h-5 text-gray-400 mx-auto mb-2" />
                        <div class="text-2xl font-bold text-gray-900">{{ userProfile.skills.length }}</div>
                        <div class="text-xs text-gray-500 mt-1">Competências</div>
                    </div>
                    
                    <!-- Chats Count -->
                    <div v-if="store.settings.linkedinData.chats && store.settings.linkedinData.chats.length > 0" class="text-center p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <MessageSquare class="w-5 h-5 text-gray-400 mx-auto mb-2" />
                        <div class="text-2xl font-bold text-gray-900">{{ store.settings.linkedinData.chats.length }}</div>
                        <div class="text-xs text-gray-500 mt-1">Conversas</div>
                    </div>
                </div>
            </div>
        </div>
      </div>

      
      <!-- Footer -->
       <div class="col-span-1 md:col-span-2 flex justify-between mt-8">
        <button 
          @click="store.setPipelineStep(1)"
          class="text-gray-500 hover:text-black px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 font-medium"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Voltar</span>
        </button>

        <button 
          @click="handleNext"
          :disabled="!source.connected"
          class="bg-black text-white px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>Continuar</span>
          <ArrowRight class="w-4 h-4" />
        </button>
      </div>

    </div>
  </div>
</template>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}
</style>
