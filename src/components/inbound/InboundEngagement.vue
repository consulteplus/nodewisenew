<script setup>
import { ref, computed, onMounted } from 'vue'
import { store } from '@/store'
import { UnipileService } from '@/services/unipile'
import { Search, MessageCircle, Send, RefreshCcw, Loader2, MoreHorizontal } from 'lucide-vue-next'

const data = computed(() => store.inbound)
const isLoading = ref(false)
const isLoadingMessages = ref(false)
const error = ref(null)

// Auto-refresh on mount if connected
onMounted(() => {
    if (store.settings?.unipileConnected) {
        handleRefresh()
    }
})

// Map Unipile Chats if available
const realChats = computed(() => {
    const rawChats = store.settings?.linkedinData?.chats || []
    if (rawChats.length === 0) return []

    // Get current user ID to filtered out from attendees
    const myProviderId = store.settings?.linkedinData?.account?.providerId || 'me'

    return rawChats.map(chat => {
        // Try to find attendee info. If missing, use provider_id
        const other = chat.attendees ? chat.attendees.find(a => a.provider_id !== myProviderId) : null
        
        let name = 'LinkedIn Contact'
        if (other?.name) name = other.name
        else if (chat.attendee_provider_id) name = `User ${chat.attendee_provider_id.substring(0, 8)}...`

        const avatar = other?.picture_url || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'
        
        // Use locally stored messages history if available (we will attach this dynamically)
        const localHistory = chat.messages || []
        const lastMsg = localHistory.length > 0 ? localHistory[localHistory.length - 1] : null

        return {
            id: chat.id,
            user: name,
            avatar: avatar,
            time: new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            preview: lastMsg ? lastMsg.text : (chat.last_message_text || 'Clique para carregar...'),
            unread: chat.unread_count > 0,
            type: 'DM',
            attendee_provider_id: chat.attendee_provider_id,
            account_id: chat.account_id,
            history: localHistory.length > 0 ? localHistory : []
        }
    })
})

const threads = computed(() => {
    // Prefer real chats if available (ignore connected flag to be safe)
    if (realChats.value.length > 0) {
        return realChats.value
    }
    return data.value.engagementThreads
})

const handleRefresh = async () => {
    if (!store.settings?.unipileConnected) return
    
    isLoading.value = true
    error.value = null
    
    try {
        const dsn = store.settings.unipileDsn
        const token = store.settings.unipileToken
        const accountId = store.settings.linkedinData?.account?.id || store.settings.unipileAccountId

        if (!dsn || !token || !accountId) throw new Error('Credenciais incompletas')

        const chatsData = await UnipileService.getChats(dsn, token, accountId, { limit: 20 })
        const chats = chatsData.items || chatsData
        
        // Update store
        store.settings.linkedinData = {
            ...store.settings.linkedinData,
            chats: chats
        }
        store.saveState()
        
        // Trigger enrichment in background
        enrichChats(chats, dsn, token, accountId)
        
    } catch (e) {
        console.error('Failed to refresh chats:', e)
        error.value = 'Erro ao atualizar'
    } finally {
        isLoading.value = false
    }
}

const enrichChats = async (chats, dsn, token, accountId) => {
    // Process chats one by one to avoid rate limits
    // Optimization: Prioritize visible/top chats first
    for (const chat of chats) {
        try {
            // 1. Fetch Name/Avatar if missing (attendee_provider_id check)
            // Use identifier from provider_id
            if (!chat.attendees || chat.attendees.length === 0) {
               if (chat.attendee_provider_id) {
                   try {
                       const profile = await UnipileService.getProfileByIdentifier(dsn, token, accountId, chat.attendee_provider_id)
                       
                       // Manually inject into chat object in store for reactivity
                       const chatInStore = store.settings.linkedinData.chats.find(c => c.id === chat.id)
                       if (chatInStore && profile) {
                           // Mock attendees structure for consistent UI
                           if (!chatInStore.attendees) chatInStore.attendees = []
                           chatInStore.attendees.push({
                               provider_id: chat.attendee_provider_id,
                               name: profile.name || (profile.first_name ? `${profile.first_name} ${profile.last_name}` : `User ${chat.attendee_provider_id.substring(0,6)}`),
                               picture_url: profile.profile_picture_url || profile.avatar
                           })
                       }
                   } catch (e) {
                       console.warn(`Failed to enrich profile for ${chat.attendee_provider_id}`, e)
                   }
               }
            }

            // 2. Fetch Preview if missing (last_message_text check)
            const chatInStore = store.settings.linkedinData.chats.find(c => c.id === chat.id)
            if (chatInStore && (!chatInStore.last_message_text || !chatInStore.messages || chatInStore.messages.length === 0)) {
                const messagesData = await UnipileService.getChatMessages(dsn, token, chat.id, { limit: 1 })
                const messages = messagesData.items || messagesData
                
                if (messages && messages.length > 0) {
                    const lastMsg = messages[0] // Assuming newest first? Or check
                    // Unipile messages might be chronological or reverse. Usually newest last (if getting history), or newest first (if pagination default).
                    // Let's assume the first item is relevant for preview or check timestamp.
                    const text = lastMsg.text || (lastMsg.attachments?.length > 0 ? '[Anexo]' : 'Mensagem')
                    
                    chatInStore.last_message_text = text
                    
                    // Also populate messages if empty so click is instant
                    if (!chatInStore.messages) {
                        const myProviderId = store.settings?.linkedinData?.account?.providerId || 'me'
                        chatInStore.messages = messages.map(msg => ({
                            sender: (msg.sender_id === myProviderId || msg.sender_id === 'me') ? 'me' : 'other',
                            text: msg.text || (msg.attachments && msg.attachments.length > 0 ? '[Anexo]' : 'Mensagem sem texto'),
                            timestamp: msg.timestamp
                        })).reverse()
                    }
                }
            }
            
        } catch (e) {
            console.warn(`Failed to enrich chat ${chat.id}`, e)
        }
        
        // Small delay to be nice to API
        await new Promise(r => setTimeout(r, 200)) 
    }
    store.saveState()
}

const activeFilter = ref('all') // 'all' | 'unread'
const selectedThread = ref(null) // Start null to allow auto-select logic
const replyText = ref('')

// Auto-select first thread on load if available
if (!selectedThread.value && threads.value.length > 0) {
    selectedThread.value = threads.value[0]
}

const filteredThreads = computed(() => {
  if (activeFilter.value === 'unread') {
    return threads.value.filter(t => t.unread)
  }
  return threads.value
})

const selectThread = async (thread) => {
  selectedThread.value = thread
  // Mark as read simulation
  thread.unread = false

  // If it's a real chat and history is empty, fetch full history (if enrichment only got 1)
  // Check if we have more than 1 message or just the preview one
  /* The enrichment fetches limit=1, so we might want to fetch more on click */
  if (store.settings.unipileConnected && thread.id && (!thread.history || thread.history.length <= 1)) {
     await fetchMessagesForThread(thread)
  }
}

const fetchMessagesForThread = async (thread) => {
    isLoadingMessages.value = true
    try {
        const dsn = store.settings.unipileDsn
        const token = store.settings.unipileToken
        // We use the ID from the chat object we mapped
        const chatId = thread.id 
        
        const messagesData = await UnipileService.getChatMessages(dsn, token, chatId)
        const messages = messagesData.items || messagesData

        // Map messages to UI format
        const myProviderId = store.settings?.linkedinData?.account?.providerId || 'me'
        
        const formattedMessages = messages.map(msg => ({
            sender: (msg.sender_id === myProviderId || msg.sender_id === 'me') ? 'me' : 'other',
            text: msg.text || (msg.attachments && msg.attachments.length > 0 ? '[Anexo]' : 'Mensagem sem texto'),
            timestamp: msg.timestamp
        })).reverse() // Unipile usually returns newest first? verify.

        // Update the store object directly to persist in this session
        const chatInStore = store.settings.linkedinData.chats.find(c => c.id === thread.id)
        if (chatInStore) {
            chatInStore.messages = formattedMessages
        }
        // Force reactivity update if needed (created local copy above but referencing store helps)
        
    } catch (e) {
        console.error('Failed to fetch messages', e)
    } finally {
        isLoadingMessages.value = false
    }
}

const sendReply = () => {
    if (!replyText.value) return
    selectedThread.value.history.push({
        sender: 'me',
        text: replyText.value
    })
    replyText.value = ''
}
</script>

<template>
  <div class="h-[calc(100vh-200px)] min-h-[600px] flex gap-6 animate-fade-in text-sm">
    <!-- Sidebar: Threads List -->
    <div class="w-1/3 bg-white border border-gray-100 rounded-xl flex flex-col overflow-hidden">
      <!-- Search & Filter -->
      <div class="p-4 border-b border-gray-50 space-y-3">
        <div class="flex gap-2">
            <div class="relative flex-1">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Buscar mensagens..." class="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-lg text-sm border-none focus:ring-1 focus:ring-black/10 outline-none" />
            </div>
            <button 
                @click="handleRefresh" 
                class="p-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                :disabled="isLoading"
                title="Sincronizar Mensagens"
            >
                <Loader2 v-if="isLoading" class="w-5 h-5 animate-spin text-black" />
                <RefreshCcw v-else class="w-5 h-5" />
            </button>
        </div>
        <div class="flex gap-2">
            <button 
                @click="activeFilter = 'all'"
                class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                :class="activeFilter === 'all' ? 'bg-black text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'"
            >Todas</button>
            <button 
                @click="activeFilter = 'unread'"
                class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                :class="activeFilter === 'unread' ? 'bg-black text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'"
            >Não Lidas</button>
        </div>
      </div>

      <!-- List -->
      <div class="flex-1 overflow-y-auto">
        <div 
          v-for="thread in filteredThreads" 
          :key="thread.id"
          @click="selectThread(thread)"
          class="p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-50 transition-colors relative"
          :class="selectedThread?.id === thread.id ? 'bg-blue-50/50' : ''"
        >
          <div v-if="thread.unread" class="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>
          <div class="flex justify-between items-start mb-1">
            <div class="flex items-center gap-2">
               <img :src="thread.avatar" class="w-8 h-8 rounded-full bg-gray-200" />
               <span class="font-semibold text-gray-900">{{ thread.user }}</span>
            </div>
            <span class="text-[10px] text-gray-400">{{ thread.time }}</span>
          </div>
          <p class="text-xs text-gray-500 line-clamp-2 pl-10">
            <span v-if="thread.type === 'Comentário'" class="font-bold text-gray-400 uppercase text-[9px] tracking-wide mr-1">Comentário:</span>
            {{ thread.preview }}
          </p>
        </div>
      </div>
    </div>

    <!-- Main Chat Area -->
    <div v-if="selectedThread" class="flex-1 bg-white border border-gray-100 rounded-xl flex flex-col overflow-hidden">
      <!-- Chat Header -->
      <div class="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
        <div class="flex items-center gap-3">
           <img :src="selectedThread.avatar" class="w-10 h-10 rounded-full bg-gray-200" />
           <div>
             <h3 class="font-bold text-gray-900">{{ selectedThread.user }}</h3>
             <p class="text-xs text-gray-400 capitalize">{{ selectedThread.type }} • Ativo agora</p>
           </div>
        </div>
        <button class="text-gray-400 hover:text-black transition-colors">
            <MoreHorizontal class="w-5 h-5" />
        </button>
      </div>

      <!-- Messages -->
      <div class="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/10 relative">
         <div v-if="isLoadingMessages" class="absolute inset-0 flex items-center justify-center bg-white/50 z-10">
             <Loader2 class="w-8 h-8 animate-spin text-blue-600" />
         </div>
         <div 
            v-for="(msg, index) in selectedThread.history" 
            :key="index"
            class="flex gap-3"
            :class="msg.sender === 'me' ? 'justify-end' : 'justify-start'"
         >
            <img v-if="msg.sender !== 'me'" :src="selectedThread.avatar" class="w-8 h-8 rounded-full bg-gray-200 mt-1" />
            
            <div 
              class="max-w-[70%] p-3 rounded-2xl text-sm"
              :class="msg.sender === 'me' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'"
            >
              {{ msg.text }}
            </div>
         </div>
      </div>

      <!-- Input Area -->
      <div class="p-4 bg-white border-t border-gray-100">
         <div class="relative">
            <input 
              v-model="replyText"
              @keyup.enter="sendReply"
              type="text" 
              placeholder="Digite sua resposta..." 
              class="w-full pl-4 pr-12 py-3 bg-gray-50 border-none rounded-xl focus:ring-1 focus:ring-blue-500/20 focus:bg-white transition-all outline-none"
            />
            <button 
              @click="sendReply"
              class="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                :disabled="!replyText"
                :class="!replyText ? 'opacity-50 cursor-not-allowed' : ''"
            >
               <Send class="w-4 h-4" />
            </button>
         </div>
         <div class="flex justify-between items-center mt-2 px-1">
            <div class="flex gap-3 text-xs text-gray-400">
                <button class="hover:text-blue-500 transition-colors font-medium">✨ Resposta IA</button>
                <button class="hover:text-gray-600 transition-colors">Respostas Salvas</button>
            </div>
            <div class="text-[10px] text-gray-300">Pressione Enter para enviar</div>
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
