<script setup>
import { computed, ref, onMounted } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import InboundView from '../components/InboundView.vue'
import OutboundView from '../components/OutboundView.vue'
import StrategyView from '../components/StrategyView.vue'
import PipelineView from '../components/PipelineView.vue'
import SettingsView from '../components/SettingsView.vue'
import InboundEngagement from '../components/inbound/InboundEngagement.vue'
import { Bell, Search, MessageSquare, Hammer, Inbox } from 'lucide-vue-next'
import { store } from '../store'
import { supabase } from '../services/supabase'
import UnipileDebugger from '../components/dev/UnipileDebugger.vue'

onMounted(() => {
  store.init()
})

const modules = [
  { id: 'strategy', label: 'Strategy' },
  { id: 'inbound', label: 'Inbound' },
  { id: 'outbound', label: 'Outbound' }
]

const currentView = computed(() => {
  switch(store.activeModule) {
    case 'inbound': return InboundView;
    case 'outbound': return OutboundView;
    case 'strategy': return StrategyView;
    case 'pipeline': return PipelineView;
    case 'settings': return SettingsView;
    case 'inbox': return InboundEngagement;
    case 'dev': return UnipileDebugger;
    default: return StrategyView;
  }
})

const getTitle = computed(() => {
  const mod = modules.find(m => m.id === store.activeModule)
  return mod ? mod.label : 'Dashboard'
})

import { useRouter } from 'vue-router'
const router = useRouter()

const handleLogout = async () => {
    store.setSession(null)
    await supabase.auth.signOut()
    router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-white text-black flex font-sans antialiased">
    <!-- Contextual Sidebar -->
    <Sidebar />

    <div class="flex-1 flex flex-col ml-64 transition-all duration-300">
      <!-- Top Navigation (Browser Style) -->
      <header class="h-14 border-b border-gray-100 flex items-center justify-between px-8 bg-white/95 backdrop-blur-sm sticky top-0 z-30">
        <!-- Module Tabs -->
        <nav class="flex h-full items-center gap-8 translate-y-[1px]">
          <button 
            v-for="mod in modules" 
            :key="mod.id"
            @click="store.setModule(mod.id)"
            class="h-full px-1 relative text-sm font-medium transition-colors"
            :class="store.activeModule === mod.id ? 'text-black' : 'text-gray-400 hover:text-gray-600'"
          >
            {{ mod.label }}
            <div 
              v-if="store.activeModule === mod.id" 
              class="absolute bottom-0 left-0 w-full h-[2px] bg-black rounded-t-full"
            ></div>
          </button>
        </nav>

        <!-- Right Tools -->
        <div class="flex items-center gap-6">
          <div class="relative hidden sm:block group">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-black transition-colors" />
            <input 
              type="text" 
              placeholder="Quick Jump (Cmd+K)..." 
              class="pl-10 pr-4 py-1.5 bg-gray-50 border-none rounded-lg text-xs w-56 focus:ring-1 focus:ring-black/10 focus:bg-white transition-all outline-none"
            />
          </div>
          <div class="h-4 w-[1px] bg-gray-200"></div>
          
          <button 
            @click="store.setModule('dev')"
            class="p-1.5 text-gray-400 hover:text-black transition-colors relative"
            :class="store.activeModule === 'dev' ? 'text-black bg-gray-50 rounded-lg' : ''"
            title="Dev Tools"
          >
            <Hammer class="w-4 h-4" />
          </button>

          <button 
            @click="store.setModule('inbox')"
            class="p-1.5 text-gray-400 hover:text-black transition-colors relative"
            :class="store.activeModule === 'inbox' ? 'text-black bg-gray-50 rounded-lg' : ''"
            title="Inbox"
          >
            <Inbox class="w-4 h-4" />
          </button>

          <button class="p-1.5 text-gray-400 hover:text-black transition-colors relative" title="Notifications">
            <Bell class="w-4 h-4" />
            <span class="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-white"></span>
          </button>
          
          <div v-if="store.user" class="relative group cursor-pointer">
            <div  class="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 border border-gray-200 flex items-center justify-center text-xs font-medium text-indigo-700 shadow-sm overflow-hidden">
                <img v-if="store.user.avatar" :src="store.user.avatar" :alt="store.user.name" class="h-full w-full object-cover" />
                <span v-else>{{ store.user.name.charAt(0).toUpperCase() }}</span>
            </div>
            
            <!-- Simple Dropdown -->
            <div class="absolute right-0 top-full pt-2 w-48 hidden group-hover:block z-50">
                <div class="bg-white rounded-md shadow-lg py-1 border border-gray-100">
                    <div class="px-4 py-2 border-b border-gray-50">
                        <p class="text-sm font-medium text-gray-900 truncate">{{ store.user.name }}</p>
                        <p class="text-xs text-gray-500 truncate">{{ store.user.email }}</p>
                    </div>
                    <button @click="handleLogout" class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 flex items-center gap-2">
                        Sair
                    </button>
                </div>
            </div>
          </div>
          <div v-else class="h-8 w-8 rounded-full bg-gray-200 animate-pulse"></div>
        </div>
      </header>

      <!-- Content Area -->
      <main class="p-10 flex-1 bg-white">
        <div class="mx-auto transition-all duration-300" :class="((store.activeModule === 'outbound' && store.pipeline.setupCompleted) || store.activeModule === 'inbound' || store.activeModule === 'strategy') ? 'max-w-full' : 'max-w-7xl'">
          <Transition name="fade" mode="out-in">
            <component :is="currentView" :active-sub-tab="store.activeSubTab" />
          </Transition>
        </div>
      </main>
    </div>
  </div>
</template>
