<script setup>
import { computed, ref } from 'vue'
import { store } from '@/store'
import { Linkedin, CheckCircle2, AlertCircle, TrendingUp, Mail, UserPlus, Crown, ExternalLink, RefreshCw, Trash2 } from 'lucide-vue-next'

const account = computed(() => store.settings?.linkedinData?.account || {})
const limits = computed(() => store.settings?.linkedinData?.limits || {})
const plan = computed(() => store.settings?.linkedinData?.plan || {})

const unipileToken = ref(store.settings?.unipileToken || '')
const unipileDsn = ref(store.settings?.unipileDsn || 'https://api22.unipile.com:15295/api/v1')
const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

import { UnipileService } from '@/services/unipile'

const syncProfile = async () => {
    loading.value = true
    successMessage.value = ''
    errorMessage.value = ''
    
    try {
        if (!unipileDsn.value || !unipileToken.value) {
            throw new Error('DSN e Token são obrigatórios.')
        }

        // 1. Get Account ID (either from store or fetch first avail)
        let accountId = store.settings.unipileAccountId
        if (!accountId) {
             const accounts = await UnipileService.getAccounts(unipileDsn.value, unipileToken.value)
             const linkedIn = (accounts.items || accounts).find(a => a.type === 'LINKEDIN')
             if (!linkedIn) throw new Error('Nenhuma conta LinkedIn conectada.')
             accountId = linkedIn.id
             store.settings.unipileAccountId = accountId
        }

        // 2. Fetch Basic Profile to get Identifier
        const basicProfile = await UnipileService.getProfile(unipileDsn.value, unipileToken.value, accountId)
        const identifier = basicProfile.id || basicProfile.provider_id || basicProfile.public_identifier

        if (!identifier) {
            throw new Error('Não foi possível identificar o usuário LinkedIn.')
        }

        // 3. Fetch Full Profile (for connections count)
        const profile = await UnipileService.getProfileByIdentifier(unipileDsn.value, unipileToken.value, accountId, identifier)

        // 4. Update Store (Preserving data)
        const existingData = store.settings.linkedinData || {}
        
        // CRITICAL: Save Credentials to Store so other components (SegmentationStep) can use them
        store.settings.unipileDsn = unipileDsn.value
        store.settings.unipileToken = unipileToken.value
        store.settings.unipileAccountId = accountId
        
        store.settings.linkedinData = {
            ...existingData,
            account: {
                ...existingData.account,
                name: profile.name || (profile.first_name && profile.last_name ? `${profile.first_name} ${profile.last_name}` : basicProfile.name),
                headline: profile.headline || basicProfile.headline,
                avatar: profile.profile_picture_url || profile.avatar || basicProfile.profile_picture_url || basicProfile.avatar,
                connections: profile.connections_count // Now this should be populated
            },
            lastSync: new Date().toISOString()
        }
        
        // Mark as connected
        store.settings.unipileConnected = true
        
        // Persist to DB immediately
        await store.saveState()

        successMessage.value = 'Perfil sincronizado com sucesso!'
        setTimeout(() => successMessage.value = '', 3000)

    } catch (e) {
        console.error(e)
        errorMessage.value = 'Falha ao sincronizar: ' + (e.message || e)
    } finally {
        loading.value = false
    }
}

const getUsageColor = (current, max) => {
    const percentage = (current / max) * 100
    if (percentage > 90) return 'bg-red-500'
    if (percentage > 70) return 'bg-orange-500'
    return 'bg-green-500'
}
const disconnectAccount = () => {
    store.settings.unipileConnected = false
    store.settings.unipileAccountId = null
    // Reset to mock or empty to clear UI
    store.settings.linkedinData = {
         account: {
            name: 'Não Conectado',
            headline: 'Sincronize para ver seus dados',
            avatar: 'https://cdn-icons-png.flaticon.com/512/174/174857.png',
            connections: 'N/A'
        },
        plan: {
            type: 'Unknown',
            inmails: 0,
            renewalDate: '-'
        },
        limits: {
            invites: { current: 0, max: 100 },
            messages: { current: 0, max: 50 },
            resetIn: 0
        }
    }
    
    successMessage.value = 'Conta desconectada.'
    setTimeout(() => successMessage.value = '', 3000)
}
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Account Overview -->
    <div class="glass-panel p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="flex items-center gap-4 w-full md:w-auto">
            <div class="relative">
                <img :src="account.avatar" class="w-16 h-16 rounded-full border-2 border-white shadow-sm" />
                <div class="absolute -bottom-1 -right-1 bg-green-500 border-2 border-white w-5 h-5 rounded-full flex items-center justify-center">
                    <Linkedin class="w-3 h-3 text-white fill-current" />
                </div>
            </div>
            <div>
                <h2 class="text-lg font-bold flex items-center gap-2">
                    {{ account.name }}
                    <span v-if="plan.type === 'Sales Navigator'" class="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] uppercase font-bold rounded-full flex items-center gap-1">
                        <Crown class="w-3 h-3" /> Sales Nav
                    </span>
                    <span v-else-if="plan.type === 'Premium'" class="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] uppercase font-bold rounded-full flex items-center gap-1">
                        <Crown class="w-3 h-3" /> Premium
                    </span>
                </h2>
                <p class="text-sm text-gray-500">{{ account.headline }}</p>
            </div>
        </div>

        <div class="flex gap-4 w-full md:w-auto">
            <div class="flex-1 md:flex-none bg-blue-50/50 p-4 rounded-xl border border-blue-100 text-center min-w-[120px]">
                <div class="text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">InMails</div>
                <div class="text-2xl font-bold text-blue-900">{{ plan.inmails }}</div>
                <div class="text-[10px] text-blue-400">Créditos Disp.</div>
            </div>
            <div class="flex-1 md:flex-none bg-gray-50 p-4 rounded-xl border border-gray-100 text-center min-w-[120px]">
                <div class="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Conexões</div>
                <div class="text-2xl font-bold text-gray-900">{{ account.connections }}</div>
                <div class="text-[10px] text-gray-400">Total na Rede</div>
            </div>
        </div>
    </div>

    <!-- Usage Limits -->
    <div class="grid md:grid-cols-2 gap-6">
        <!-- Weekly Invitations -->
        <div class="glass-panel p-6">
            <div class="flex justify-between items-center mb-4">
                <div class="flex items-center gap-3">
                    <div class="p-2 bg-purple-50 rounded-lg text-purple-600">
                        <UserPlus class="w-5 h-5" />
                    </div>
                    <div>
                        <h3 class="font-bold text-sm">Convites Semanais</h3>
                        <p class="text-xs text-gray-400">Renova em {{ limits.resetIn }} dias</p>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-lg font-bold">{{ limits.invites.current }} <span class="text-gray-300 text-sm">/ {{ limits.invites.max }}</span></div>
                </div>
            </div>
            
            <div class="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div 
                    class="h-full rounded-full transition-all duration-500" 
                    :class="getUsageColor(limits.invites.current, limits.invites.max)"
                    :style="{ width: (limits.invites.current / limits.invites.max) * 100 + '%' }"
                ></div>
            </div>
            <p class="text-xs text-gray-400 mt-2 text-right">
                {{ Math.round((limits.invites.current / limits.invites.max) * 100) }}% utilizado
            </p>
        </div>

        <!-- Daily Messages -->
        <div class="glass-panel p-6">
             <div class="flex justify-between items-center mb-4">
                <div class="flex items-center gap-3">
                    <div class="p-2 bg-blue-50 rounded-lg text-blue-600">
                        <Mail class="w-5 h-5" />
                    </div>
                    <div>
                        <h3 class="font-bold text-sm">Mensagens Diárias</h3>
                        <p class="text-xs text-gray-400">Renova amanhã</p>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-lg font-bold">{{ limits.messages.current }} <span class="text-gray-300 text-sm">/ {{ limits.messages.max }}</span></div>
                </div>
            </div>
            
            <div class="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div 
                    class="h-full rounded-full transition-all duration-500" 
                    :class="getUsageColor(limits.messages.current, limits.messages.max)"
                    :style="{ width: (limits.messages.current / limits.messages.max) * 100 + '%' }"
                ></div>
            </div>
            <p class="text-xs text-gray-400 mt-2 text-right">
                {{ Math.round((limits.messages.current / limits.messages.max) * 100) }}% utilizado
            </p>
        </div>
    </div>

    <!-- Account Actions -->
    <div class="flex flex-col md:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-100">
        <div class="flex flex-col gap-3 w-full md:w-auto">
            <div class="relative w-full md:w-96">
                <input 
                    type="text" 
                    v-model="unipileDsn" 
                    placeholder="DSN Unipile (URL)" 
                    class="w-full pl-4 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:border-black outline-none transition-all mb-2"
                />
                <input 
                    type="password" 
                    v-model="unipileToken" 
                    placeholder="Token Unipile (API Key)" 
                    class="w-full pl-4 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:border-black outline-none transition-all"
                />
                <div v-if="successMessage" class="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                    <CheckCircle2 class="w-4 h-4" />
                </div>
            </div>
            <div class="flex gap-2">
                <button 
                    @click="syncProfile"
                    :disabled="loading || !unipileToken || !unipileDsn"
                    class="flex-1 px-4 py-2 bg-black text-white text-sm font-bold rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                    <RefreshCw v-if="loading" class="w-4 h-4 animate-spin" />
                    <span v-else>Sincronizar</span>
                </button>
                
                <button 
                    v-if="store.settings.linkedInData?.account?.id || store.settings.unipileConnected"
                    @click="disconnectAccount"
                    class="px-4 py-2 bg-red-50 text-red-600 border border-red-100 text-sm font-bold rounded-lg hover:bg-red-100 transition-all flex items-center justify-center gap-2"
                    title="Desconectar conta (mantém credenciais)"
                >
                    <Trash2 class="w-4 h-4" />
                </button>
            </div>
        </div>
        
        <div v-if="errorMessage" class="text-sm text-red-500 flex items-center gap-2">
            <AlertCircle class="w-4 h-4" />
            {{ errorMessage }}
        </div>

        <button class="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-2 ml-auto">
            <ExternalLink class="w-4 h-4" /> Abrir LinkedIn
        </button>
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
