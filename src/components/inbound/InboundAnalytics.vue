<script setup>
import { computed } from 'vue'
import { store } from '@/store'
import { TrendingUp, TrendingDown, Users, Eye, MousePointerClick } from 'lucide-vue-next'

const data = computed(() => store.inbound)
const history = computed(() => data.value.analyticsHistory)

const maxReach = Math.max(...history.value.reach)
const maxEngagement = Math.max(...history.value.engagement)
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Top KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="glass-panel p-6">
        <div class="flex justify-between items-start mb-2">
          <div class="text-sm font-medium text-gray-500">Alcance Total (30d)</div>
          <span class="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded flex items-center gap-1">
            <TrendingUp class="w-3 h-3" /> +12%
          </span>
        </div>
        <div class="text-3xl font-bold tracking-tight">{{ data.metrics.reach.value.toLocaleString() }}</div>
      </div>

      <div class="glass-panel p-6">
        <div class="flex justify-between items-start mb-2">
          <div class="text-sm font-medium text-gray-500">Taxa de Engajamento</div>
           <span class="text-xs text-red-500 font-bold bg-red-50 px-2 py-1 rounded flex items-center gap-1">
            <TrendingDown class="w-3 h-3" /> -2%
          </span>
        </div>
        <div class="text-3xl font-bold tracking-tight">{{ data.metrics.engagement.value }}%</div>
      </div>

      <div class="glass-panel p-6">
        <div class="flex justify-between items-start mb-2">
          <div class="text-sm font-medium text-gray-500">Visitas ao Perfil</div>
          <span class="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded flex items-center gap-1">
            <TrendingUp class="w-3 h-3" /> +5%
          </span>
        </div>
        <div class="text-3xl font-bold tracking-tight">{{ data.metrics.visits.value }}</div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Reach Chart -->
      <div class="glass-panel p-6">
        <h3 class="font-bold text-lg mb-6 flex items-center gap-2">
          <Eye class="w-5 h-5 text-blue-500" />
          Análise de Alcance
        </h3>
        <div class="h-64 flex items-end justify-between gap-2">
          <div 
            v-for="(val, index) in history.reach" 
            :key="index" 
            class="w-full bg-blue-100 hover:bg-blue-200 transition-colors rounded-t-sm relative group"
            :style="{ height: (val / maxReach * 100) + '%' }"
          >
            <div class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded pointer-events-none transition-opacity">
              {{ val }}
            </div>
            <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 font-medium">
              {{ history.labels[index] }}
            </div>
          </div>
        </div>
      </div>

      <!-- Engagement Chart -->
      <div class="glass-panel p-6">
        <h3 class="font-bold text-lg mb-6 flex items-center gap-2">
          <MousePointerClick class="w-5 h-5 text-purple-500" />
          Tendências de Engajamento
        </h3>
        <div class="h-64 flex items-end justify-between gap-2">
          <div 
            v-for="(val, index) in history.engagement" 
            :key="index" 
            class="w-full bg-purple-100 hover:bg-purple-200 transition-colors rounded-t-sm relative group"
            :style="{ height: (val / maxEngagement * 100) + '%' }"
          >
            <div class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded pointer-events-none transition-opacity">
              {{ val }}
            </div>
             <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 font-medium">
              {{ history.labels[index] }}
            </div>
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
