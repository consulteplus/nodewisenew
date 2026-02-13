<script setup>
import { computed } from 'vue'
import { store } from '@/store'
import { Database, CheckCircle2, RotateCw, Settings } from 'lucide-vue-next'

const data = computed(() => store.outbound)
const sync = computed(() => data.value.crmSync)
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Header with Status -->
    <div class="glass-panel p-6 flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
            <Database class="w-6 h-6 text-orange-600" />
        </div>
        <div>
            <h2 class="text-lg font-bold">Integração CRM</h2>
            <div class="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                <div class="w-2 h-2 rounded-full bg-green-500"></div>
                Conectado ao {{ sync.platform }}
            </div>
        </div>
      </div>

      <div class="text-right">
        <div class="text-xs text-gray-400 mb-1">Última Sincronização</div>
        <div class="font-medium text-sm flex items-center gap-2">
            {{ sync.lastSync }}
            <button class="p-1 hover:bg-gray-100 rounded-full transition-colors">
                <RotateCw class="w-3.5 h-3.5 text-gray-400" />
            </button>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 gap-6">
        <div class="glass-panel p-6">
            <div class="text-sm text-gray-500 mb-2">Registros Sincronizados</div>
            <div class="text-3xl font-bold">{{ sync.recordsSynced }}</div>
        </div>
        <div class="glass-panel p-6">
            <div class="text-sm text-gray-500 mb-2">Saúde da Sincronização</div>
            <div class="text-3xl font-bold text-green-600 flex items-center gap-2">
                100% <CheckCircle2 class="w-6 h-6" />
            </div>
        </div>
    </div>

    <!-- Mapping Configuration -->
    <div class="glass-panel">
      <div class="px-6 py-4 border-b border-gray-50 flex justify-between items-center">
        <h3 class="font-bold text-sm">Mapeamento de Campos</h3>
        <button class="text-xs text-gray-500 hover:text-black flex items-center gap-1">
            <Settings class="w-3 h-3" /> Configurar
        </button>
      </div>
      
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
            <tr>
                <th class="px-6 py-3 w-1/3">Campo NodeWise</th>
                <th class="px-6 py-3 w-1/3">Campo {{ sync.platform }}</th>
                <th class="px-6 py-3 text-right">Status</th>
            </tr>
        </thead>
        <tbody class="divide-y divide-gray-50">
            <tr v-for="(map, index) in sync.mapping" :key="index">
                <td class="px-6 py-4 font-medium">{{ map.field }}</td>
                <td class="px-6 py-4 text-gray-500 font-mono text-xs">{{ map.crmField }}</td>
                <td class="px-6 py-4 text-right">
                    <span class="text-xs text-green-600 bg-green-50 px-2 py-1 rounded inline-flex items-center gap-1">
                        <CheckCircle2 class="w-3 h-3" /> Sincronizado
                    </span>
                </td>
            </tr>
        </tbody>
      </table>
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
