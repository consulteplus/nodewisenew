<script setup>
import { computed } from 'vue'
import { Settings, HelpCircle, LogOut } from 'lucide-vue-next'
import { store, menuConfig } from '@/store'
import AccountSwitcher from './AccountSwitcher.vue'

defineProps({
  currentModule: String,
  activeSubTab: String
})

const emit = defineEmits(['change-sub-tab'])

const menuItems = computed(() => {
  return menuConfig[store.activeModule] || []
})
</script>

<template>
  <aside class="w-64 bg-white border-r border-gray-100 flex flex-col h-screen fixed left-0 top-0 z-40">
    <!-- Logo & Account Switcher -->
    <div class="p-4 border-b border-gray-100">
      <div class="flex items-center gap-2 font-bold text-xl tracking-tighter mb-6 px-2">
        <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white">
          <span class="text-xs uppercase">Nw</span>
        </div>
        <span>NodeWise</span>
      </div>
      
      <AccountSwitcher />
    </div>

    <!-- Navigation Label -->
    <div class="px-6 pt-6 pb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
      {{ store.activeModule }} Menu
    </div>

    <!-- Contextual Navigation -->
    <nav class="flex-1 px-4 space-y-0.5">
      <div 
        v-for="item in menuItems" 
        :key="item.id"
        @click="store.setSubTab(item.id)"
        class="flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-lg cursor-pointer transition-colors mb-0.5"
        :class="store.activeSubTab === item.id ? 'bg-black text-white' : 'text-gray-500 hover:text-black hover:bg-gray-50'"
      >
        <component :is="item.icon" class="w-4 h-4" />
        <span>{{ item.label }}</span>
      </div>
    </nav>

    <!-- Footer -->
    <div class="p-4 border-t border-gray-50 flex flex-col gap-1">
      <button 
        @click="store.setModule('settings')"
        class="flex items-center gap-3 px-4 py-2 text-sm text-gray-500 hover:text-black rounded-lg hover:bg-gray-50 transition-colors w-full text-left"
        :class="{ 'bg-gray-50 text-black font-medium': store.activeModule === 'settings' }"
      >
        <Settings class="w-4 h-4" />
        Settings
      </button>
      <a href="#" class="flex items-center gap-3 px-4 py-2 text-sm text-gray-500 hover:text-black rounded-lg hover:bg-gray-50 transition-colors">
        <HelpCircle class="w-4 h-4" />
        Support
      </a>
    </div>
  </aside>
</template>

