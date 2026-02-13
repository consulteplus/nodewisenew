<script setup>
import { computed } from 'vue'
import { store } from '@/store'
import SkeletonLoader from './SkeletonLoader.vue'
import PipelineDashboard from './pipeline/PipelineDashboard.vue'
import OutboundSequences from './outbound/OutboundSequences.vue'
import OutboundLeads from './outbound/OutboundLeads.vue'
import OutboundCRM from './outbound/OutboundCRM.vue'

const props = defineProps({
  activeSubTab: String
})

const isPipelineReady = computed(() => store.pipeline.setupCompleted)

// Dynamic Component Logic
const currentComponent = computed(() => {
  switch (props.activeSubTab) {
    case 'overview': 
      // If setup is complete, show the Dashboard. Otherwise, we could show a "Setup Required" or the old static view.
      // For now, assuming if they are here, they might have skipped or we show the default empty state if not ready.
      // But based on previous logic: if pipeline ready -> Dashboard.
      return isPipelineReady.value ? PipelineDashboard : null 
    case 'sequences': return OutboundSequences
    case 'leads': return OutboundLeads
    case 'crm': return OutboundCRM
    default: return isPipelineReady.value ? PipelineDashboard : null
  }
})
</script>

<template>
  <Transition name="fade" mode="out-in">
    <component :is="currentComponent" v-if="currentComponent" :key="activeSubTab" />
    
    <!-- Fallback for Overview if Pipeline NOT ready (Old View) -->
    <div v-else-if="activeSubTab === 'overview'" class="space-y-8 animate-fade-in">
        <!-- Re-using the Mock Monitor logic for non-setup state if needed, or just a placeholder -->
        <div class="text-center p-10">
            <h2 class="text-xl font-bold mb-2">Monitor Outbound</h2>
            <p class="text-gray-500 mb-6">Complete a Configuração do Pipeline para ativar o Agente de IA.</p>
            <button @click="store.setModule('strategy'); store.setSubTab('setup')" class="bg-black text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors">
                Ir para Configuração
            </button>
            <div class="mt-4">
                <button @click="store.completeSetup()" class="text-xs text-gray-400 hover:text-gray-600 underline">
                    Já completou? Ativar Interface
                </button>
            </div>
        </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(5px);
}
</style>
