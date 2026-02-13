<script setup>
import { ref } from 'vue'
import { UnipileService } from '@/services/unipile'
import { store } from '@/store'

const token = ref(store.settings?.unipileToken || '20OENUOu.P8bTIS9A3ER9/r5XTHEmx6Zk/O4tjS73LdNEQaCx0mw=')
const dsn = ref(store.settings?.unipileDsn || 'https://api22.unipile.com:15295/api/v1')
const accountId = ref('')
const identifier = ref('')
const response = ref(null)
const error = ref(null)
const loading = ref(false)
const accounts = ref([])
const selectedSections = ref([])

const availableSections = [
    "experience",
    "education",
    "languages",
    "skills",
    "certifications",
    "volunteering_experience",
    "projects",
    "recommendations_received",
    "recommendations_given",
    "courses",
    "honors",
    "publications",
    "patents",
    "organizations"
]

const actions = [
    { label: 'Get Profile (Me)', method: 'getProfile' }
]

const searchParamType = ref('LOCATION')
const searchParamKeywords = ref('')
const searchParamTypes = ['LOCATION', 'INDUSTRY', 'COMPANY', 'SCHOOL', 'LANGUAGE', 'SERVICE_CATEGORY']

const execute = async (method) => {
    loading.value = true
    response.value = null
    error.value = null
    
    // Clean inputs
    const cleanToken = token.value.trim()
    const cleanDsn = dsn.value.trim()
    const cleanAccountId = accountId.value.trim()
    const cleanIdentifier = identifier.value.trim()

    // Persist settings temporarily
    store.settings.unipileDsn = cleanDsn
    store.settings.unipileToken = cleanToken

    try {
        let result;
        if (method === 'getAccounts') {
            result = await UnipileService.getAccounts(cleanDsn, cleanToken)
            // Handle Items array from API
            if (result.items && Array.isArray(result.items)) {
                accounts.value = result.items
            } else if (Array.isArray(result)) {
                accounts.value = result
            }
        } else if (method === 'getProfile') {
            result = await UnipileService.getProfile(cleanDsn, cleanToken, cleanAccountId)
        } else if (method === 'getProfileByIdentifier') {
            result = await UnipileService.getProfileByIdentifier(cleanDsn, cleanToken, cleanAccountId, cleanIdentifier, selectedSections.value)
        } else if (method === 'getUserIdentifier') {
            result = await UnipileService.getUserIdentifier(cleanDsn, cleanToken, cleanAccountId)
        } else if (method === 'getSearchParameters') {
            result = await UnipileService.getSearchParameters(cleanDsn, cleanToken, cleanAccountId, searchParamType.value, searchParamKeywords.value)
        }
        response.value = result
    } catch (e) {
        error.value = e.message
    } finally {
        loading.value = false
    }
}
// ... (rest of script)



const testFullSync = async () => {
    loading.value = true
    response.value = { steps: [] }
    error.value = null
    
    const cleanToken = token.value.trim()
    const cleanDsn = dsn.value.trim()

    const logStep = (step, data) => {
        response.value.steps.push({ step, data })
    }

    try {
        // Step 1: Get Accounts
        logStep('1. Fetching Accounts...', null)
        const accountsData = await UnipileService.getAccounts(cleanDsn, cleanToken)
        const accountsList = accountsData.items || accountsData
        logStep('1. Result', accountsList)

        // Step 2: Find LinkedIn Account
        const linkedinAccount = accountsList.find(acc => acc.type === 'LINKEDIN')
        if (!linkedinAccount) throw new Error('No LinkedIn account found.')
        
        accountId.value = linkedinAccount.id // Auto-fill UI
        logStep('2. Found LinkedIn Account', { name: linkedinAccount.name, id: linkedinAccount.id })

        // Step 3: Get Profile Details
        logStep('3. Fetching Profile Details...', { accountId: linkedinAccount.id })
        let profile = await UnipileService.getProfile(cleanDsn, cleanToken, linkedinAccount.id)
        
        // Fallback Logic Simulation
        if (!profile.name && linkedinAccount.name) {
             profile = { 
                 ...profile, 
                 name: linkedinAccount.name,
                 headline: 'Profissional LinkedIn',
                 avatar: 'https://cdn-icons-png.flaticon.com/512/174/174857.png'
             };
             logStep('3b. Applied Fallback Data', profile)
        } else {
             logStep('3. Result', profile)
        }

        // Step 4: Final Mapping Simulation
        const mappedData = {
            account: {
                name: profile.name || linkedinAccount.name || 'Usuário',
                headline: profile.headline || linkedinAccount.username || 'Linked Account',
                avatar: profile.profile_picture_url || profile.avatar || 'https://cdn-icons-png.flaticon.com/512/174/174857.png',
                connections: profile.connections_count || 'N/A'
            },
            connected: true
        }
        logStep('4. Final Mapped Data (Store Format)', mappedData)

        // Step 5: Fetch Posts
        // 'im.id' (Provider ID) might be required instead of public Identifier
        const providerId = linkedinAccount.connection_params?.im?.id;
        const linkedInId = providerId || linkedinAccount.connection_params?.im?.publicIdentifier || 'me';
        
        logStep(`5. Fetching Posts (users/${linkedInId}/posts)...`, { accountId: linkedinAccount.id, identifier: linkedInId })
        const postsData = await UnipileService.getPosts(cleanDsn, cleanToken, linkedinAccount.id, linkedInId, 5)
        
        // Handle Posts structure (might be items array or direct array)
        const posts = postsData.items || postsData
        logStep('5. Posts Result', { 
            count: Array.isArray(posts) ? posts.length : 'Unknown', 
            sample: Array.isArray(posts) ? posts.slice(0, 3) : posts // Pass actual array slice for UI rendering
        })

        // Step 6: Fetch Relations (Connections)
        logStep('6. Fetching Relations (Limit 5)...', { accountId: linkedinAccount.id, limit: 5 })
        const relationsData = await UnipileService.getRelations(cleanDsn, cleanToken, linkedinAccount.id, { limit: 5 })
        
        const relations = relationsData.items || relationsData
        logStep('6. Relations Result', {
            count: Array.isArray(relations) ? relations.length : 'Unknown',
            sample: Array.isArray(relations) ? relations.slice(0, 3) : relations // Pass sample for UI
        })

    } catch (e) {
        error.value = e.message
        logStep('ERROR', e.message)
    } finally {
        loading.value = false
    }
}

const autoDetectIdentifier = async () => {
    loading.value = true
    response.value = null
    error.value = null
    
    try {
        const cleanToken = token.value.trim()
        const cleanDsn = dsn.value.trim()
        const cleanAccountId = accountId.value.trim()

        // Call /users/me to get the real profile
        const profile = await UnipileService.getProfile(cleanDsn, cleanToken, cleanAccountId)
        
        // Extract IDs
        const foundId = profile.id || profile.provider_id || profile.public_identifier;
        
        if (foundId) {
            identifier.value = foundId // Use basic ID for now
            response.value = {
                message: '✅ ID Detectado com sucesso!',
                detected_ids: {
                    unipile_id: profile.id,
                    provider_id: profile.provider_id,
                    public_identifier: profile.public_identifier
                },
                full_profile: profile
            }
        } else {
             throw new Error('Nenhum ID encontrado no perfil retornado.')
        }

    } catch (e) {
        error.value = 'Falha ao detectar ID: ' + e.message
    } finally {
        loading.value = false
    }
}

const copyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(response.value, null, 2))
}
</script>

<template>
  <div class="h-full flex flex-col p-6 animate-fade-in text-left">
    <div class="mb-6">
        <h1 class="text-2xl font-bold flex items-center gap-2">
            🛠️ Unipile API Debugger
        </h1>
        <p class="text-gray-500">Teste endpoints e visualize a resposta bruta da API</p>
    </div>

    <div class="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 min-h-0">
        <!-- Controls -->
        <div class="space-y-6">
            <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <label class="block text-sm font-bold mb-2">DSN (API URL)</label>
                <input 
                    v-model="dsn" 
                    type="text"
                    class="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg font-mono text-xs focus:ring-1 focus:ring-black outline-none mb-4"
                    placeholder="Ex: https://api22.unipile.com:15295/api/v1"
                />

                <label class="block text-sm font-bold mb-2">Token (API Key)</label>
                <input 
                    v-model="token" 
                    type="password"
                    class="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg font-mono text-xs focus:ring-1 focus:ring-black outline-none mb-4"
                    placeholder="Cole seu token aqui..."
                />
                
                <div class="space-y-4">
                    <!-- Accounts Logic -->
                    <div>
                        <div class="flex justify-between items-center mb-1">
                             <label class="block text-xs font-bold">Account ID</label>
                             <button @click="execute('getAccounts')" class="text-[10px] text-blue-600 hover:underline">
                                 Buscar Contas
                             </button>
                        </div>
                        <input 
                            v-model="accountId" 
                            type="text"
                            class="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg font-mono text-xs focus:ring-1 focus:ring-black outline-none mb-2"
                            placeholder="Ex: account_123"
                        />
                        <!-- Account List -->
                        <div v-if="accounts.length > 0" class="max-h-32 overflow-y-auto border border-gray-100 rounded-lg mb-2">
                            <div 
                                v-for="acc in accounts" 
                                :key="acc.id"
                                @click="accountId = acc.id"
                                class="p-2 text-xs hover:bg-gray-50 cursor-pointer flex justify-between items-center"
                                :class="accountId === acc.id ? 'bg-blue-50 text-blue-600' : 'text-gray-600'"
                            >
                                <span>{{ acc.name || acc.username || 'Sem nome' }}</span>
                                <span class="font-mono text-[10px]">{{ acc.id }}</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label class="block text-xs font-bold mb-1">Identifier (LinkedIn URL/ID)</label>
                        <input 
                            v-model="identifier" 
                            type="text"
                            class="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg font-mono text-xs focus:ring-1 focus:ring-black outline-none"
                            placeholder="Ex: https://linkedin.com/in/..."
                        />
                    </div>

                    <!-- Sections Selector -->
                    <div class="mb-4">
                        <label class="block text-xs font-bold mb-2">Sections (Optional)</label>
                        <div class="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-100 p-2 rounded">
                            <label class="flex items-center gap-2 text-xs cursor-pointer hover:bg-purple-50 p-1 rounded font-bold text-purple-700">
                                <input type="checkbox" value="*_preview" v-model="selectedSections" class="rounded border-purple-300 text-purple-600 focus:ring-purple-500">
                                <span>*_preview (Resumo)</span>
                            </label>
                            <label v-for="section in availableSections" :key="section" class="flex items-center gap-2 text-xs cursor-pointer hover:bg-gray-50 p-1 rounded">
                                <input type="checkbox" :value="section" v-model="selectedSections" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500">
                                <span class="text-gray-600">{{ section }}</span>
                            </label>
                        </div>
                    </div>

                    <!-- LinkedIn Search Params -->
                    <div class="mb-4 bg-gray-50 border border-gray-200 p-3 rounded-lg">
                        <label class="block text-xs font-bold mb-2">LinkedIn Search Parameters</label>
                        <div class="flex gap-2 mb-2">
                             <select v-model="searchParamType" class="w-1/3 text-xs p-2 rounded border border-gray-200">
                                 <option v-for="t in searchParamTypes" :key="t" :value="t">{{ t }}</option>
                             </select>
                             <input 
                                v-model="searchParamKeywords" 
                                type="text" 
                                placeholder="Keywords (ex: Paris, Software)" 
                                class="w-2/3 text-xs p-2 rounded border border-gray-200"
                             >
                        </div>
                        <button 
                            @click="execute('getSearchParameters')"
                            :disabled="loading || !token || !accountId || !searchParamKeywords"
                            class="w-full text-xs bg-orange-100 text-orange-700 hover:bg-orange-200 p-2 rounded font-medium disabled:opacity-50"
                        >
                            Get Parameters
                        </button>
                    </div>

                    <!-- Debug Info -->
                    <div class="mb-4 p-2 bg-gray-100 rounded text-[10px] font-mono break-all text-gray-500">
                        <span class="font-bold">Preview URL Query:</span><br>
                        linkedin_sections={{ selectedSections.join('&linkedin_sections=') }}
                    </div>

                    <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Endpoints</p>
                    
                    <button 
                        @click="testFullSync"
                        :disabled="loading || !token"
                        class="w-full text-left px-4 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors flex justify-between items-center group disabled:opacity-50 disabled:cursor-not-allowed mb-6 shadow-md"
                    >
                        <span class="font-bold text-sm">Testar Fluxo Completo (Sync)</span>
                        <code class="text-[10px] bg-blue-800 text-blue-100 px-1.5 py-0.5 rounded">All Steps</code>
                    </button>

                     <button 
                        @click="execute('getProfileByIdentifier')"
                        :disabled="loading || !token || !accountId || !identifier"
                        class="w-full text-left px-4 py-3 bg-gray-50 hover:bg-black hover:text-white rounded-lg transition-colors flex justify-between items-center group disabled:opacity-50 disabled:cursor-not-allowed mb-2"
                    >
                        <span class="font-medium text-sm">Get Profile by Identifier</span>
                        <code class="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded group-hover:bg-gray-700 group-hover:text-gray-200">/users/profile</code>
                    </button>

                    <button 
                        v-for="action in actions" 
                        :key="action.method"
                        @click="execute(action.method)"
                        :disabled="loading || !token"
                        class="w-full text-left px-4 py-3 bg-gray-50 hover:bg-black hover:text-white rounded-lg transition-colors flex justify-between items-center group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <span class="font-medium text-sm">{{ action.label }}</span>
                        <code class="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded group-hover:bg-gray-700 group-hover:text-gray-200">/users/me</code>
                    </button>
                    <!-- Placeholders for future endpoints -->
                     <button disabled class="w-full text-left px-4 py-3 bg-gray-50 text-gray-300 rounded-lg flex justify-between items-center cursor-not-allowed mt-2">
                        <span class="font-medium text-sm">Get Connections (Em breve)</span>
                    </button>

                    <button 
                        @click="autoDetectIdentifier"
                        :disabled="loading || !token || !accountId"
                        class="w-full text-left px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex justify-between items-center group disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-sm"
                    >
                        <span class="font-bold text-sm">Auto-Detect My ID</span>
                        <code class="text-[10px] bg-purple-800 text-purple-100 px-1.5 py-0.5 rounded">/users/me -> ID</code>
                    </button>
                </div>
            </div>
        </div>

        <!-- Output -->
        <div class="flex flex-col bg-gray-900 rounded-xl overflow-hidden shadow-lg border border-gray-800">
            <div class="bg-gray-800 px-4 py-2 flex justify-between items-center border-b border-gray-700">
                <span class="text-xs font-mono text-gray-400">Response output</span>
                <div class="flex gap-2">
                    <button 
                        @click="response = null"
                        class="text-xs text-gray-500 hover:text-gray-300"
                    >Clear</button>
                    <button 
                        v-if="response"
                        @click="copyJson"
                        class="text-xs text-blue-400 hover:text-blue-300 font-medium"
                    >Copy JSON</button>
                </div>
            </div>
            
            <div class="flex-1 overflow-auto p-4 font-mono text-xs text-green-400 bg-gray-950">
                <div v-if="loading" class="flex items-center gap-2 text-gray-400">
                    <span class="animate-spin">⏳</span> Carregando...
                </div>
                <div v-else-if="error" class="text-red-400">
                    Error: {{ error }}
                </div>
                
                <!-- Structured Steps View -->
                <div v-else-if="response && response.steps" class="space-y-4">
                    <div v-for="(step, index) in response.steps" :key="index" class="border-b border-gray-800 pb-4 last:border-0">
                        <div class="font-bold text-blue-400 mb-1">{{ step.step }}</div>
                        
                        <!-- Special View for Posts -->
                        <div v-if="step.step.includes('Posts Result') && step.data.sample" class="mt-2">
                            <div class="text-gray-500 mb-2">Total Posts: {{ step.data.count }}</div>
                            <div class="grid gap-2">
                                <div v-for="(post, pIndex) in (Array.isArray(step.data.sample) ? step.data.sample : [step.data.sample])" :key="pIndex" class="bg-gray-900 p-2 rounded border border-gray-800">
                                    <div class="text-white mb-1 line-clamp-2">{{ post.text || post.content || 'Sem texto' }}</div>
                                    <div class="flex gap-2 text-gray-500 text-[10px]">
                                        <span>Likes: {{ post.stats?.likes || 0 }}</span>
                                        <span>Comms: {{ post.stats?.comments || 0 }}</span>
                                        <span class="ml-auto">{{ post.created_at || post.date }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Special View for Profile -->
                        <div v-else-if="step.step.includes('Mapped Data')" class="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden mt-2 relative group">
                            <!-- Fake Cover -->
                            <div class="h-16 bg-gradient-to-r from-blue-900 to-purple-900"></div>
                            
                            <div class="px-4 pb-4">
                                <div class="flex justify-between items-start">
                                    <!-- Avatar -->
                                    <div class="relative -mt-8 mb-2">
                                        <img :src="step.data.account.avatar" class="w-16 h-16 rounded-full border-4 border-gray-800 object-cover bg-white" />
                                        <div class="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-gray-800 rounded-full" title="Connected"></div>
                                    </div>
                                    
                                    <!-- Status / ID Badge -->
                                    <div class="mt-2 flex flex-col items-end">
                                        <span class="bg-blue-900/50 text-blue-300 text-[10px] px-2 py-1 rounded-full border border-blue-800 font-mono">
                                            SYNCED
                                        </span>
                                    </div>
                                </div>
                                
                                <div>
                                    <h3 class="text-white font-bold text-base">{{ step.data.account.name }}</h3>
                                    <p class="text-gray-400 text-xs mt-1 line-clamp-2 leading-relaxed">{{ step.data.account.headline }}</p>
                                </div>

                                <div class="flex items-center gap-4 mt-3 pt-3 border-t border-gray-700">
                                    <div class="flex flex-col">
                                        <span class="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Conexões</span>
                                        <span class="text-white font-mono font-bold">{{ step.data.account.connections }}</span>
                                    </div>
                                    <div v-if="step.data.account.id || step.data.providerId" class="flex flex-col">
                                        <span class="text-[10px] text-gray-500 uppercase font-bold tracking-wider">ID</span>
                                        <span class="text-gray-400 font-mono text-xs">{{ step.data.account.id || step.data.providerId || 'N/A' }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Special View for Relations -->
                        <div v-if="step.step.includes('Relations Result') && step.data.sample" class="mt-2">
                             <div class="text-gray-500 mb-2">Total Relations: {{ step.data.count }}</div>
                             <div class="grid gap-2">
                                <div v-for="(rel, rIndex) in (Array.isArray(step.data.sample) ? step.data.sample : [step.data.sample])" :key="rIndex" class="bg-gray-800 p-2 rounded border border-gray-700 flex items-center gap-3">
                                    <img :src="rel.profile_picture_url || 'https://cdn-icons-png.flaticon.com/512/174/174857.png'" class="w-8 h-8 rounded-full bg-gray-600 object-cover" />
                                    <div class="overflow-hidden">
                                        <div class="text-white text-xs font-bold truncate">{{ rel.name || 'Sem nome' }}</div>
                                        <div class="text-gray-500 text-[10px] truncate">{{ rel.headline || 'Sem título' }}</div>
                                    </div>
                                </div>
                             </div>
                        </div>

                        <!-- Default JSON View -->
                        <pre v-else class="text-gray-500 overflow-x-auto custom-scrollbar">{{ step.data }}</pre>
                    </div>
                </div>

                <!-- Raw JSON fallback -->
                <pre v-else-if="response">{{ response }}</pre>
                
                <div v-else class="text-gray-600 italic">
                    Nenhuma requisição feita ainda.
                </div>
            </div>
        </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
