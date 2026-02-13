<script setup>
import { computed } from 'vue'
import { store } from '@/store'
import SettingsCRM from './settings/SettingsCRM.vue'
import SettingsWhatsApp from './settings/SettingsWhatsApp.vue'
import SettingsLinkedIn from './settings/SettingsLinkedIn.vue'
import SettingsScoring from './settings/SettingsScoring.vue'

const props = defineProps({
  activeSubTab: String
})

const currentTabComponent = computed(() => {
  switch (props.activeSubTab) {
    case 'crm': return SettingsCRM
    case 'whatsapp': return SettingsWhatsApp
    case 'linkedin': return SettingsLinkedIn
    case 'scoring': return SettingsScoring
    default: return SettingsCRM
  }
})
</script>

<template>
  <div class="max-w-4xl mx-auto animate-fade-in">
    <div class="mb-8">
      <h1 class="text-2xl font-bold tracking-tight">Configurações do Sistema</h1>
      <p class="text-gray-500">Gerencie suas integrações e preferências globais.</p>
    </div>

    <component :is="currentTabComponent" />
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
