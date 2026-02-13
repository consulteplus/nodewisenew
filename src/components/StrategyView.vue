<script setup>
import { computed } from 'vue'
import { GitMerge, ArrowRight, Calendar, Check, Circle, Settings, Users, MessageSquare, TrendingUp, Target } from 'lucide-vue-next'
import { store } from '@/store'
import SkeletonLoader from './SkeletonLoader.vue'
import PipelineWizard from './pipeline/PipelineWizard.vue'
import StrategySummary from './strategy/StrategySummary.vue'
import MetricsCard from './MetricsCard.vue'

const props = defineProps({
  activeSubTab: String
})

const data = computed(() => store.strategy)
const isSetupCompleted = computed(() => store.pipeline.setupCompleted)

const currentComponent = computed(() => {
    switch(props.activeSubTab) {
        case 'overview': return null // Handled by template v-if for now to preserve existing layout code structure
        case 'setup': return isSetupCompleted.value ? StrategySummary : PipelineWizard
        default: return null
    }
})

const getTimelineIcon = (type) => {
  return type === 'inbound' ? 'bg-black border-black' : (type === 'outbound' ? 'bg-white border-black' : 'bg-gray-200 border-gray-200')
}
</script>

<template>
  <div v-if="activeSubTab === 'setup'" class="animate-fade-in h-full">
    <component :is="currentComponent" />
  </div>

  <div v-else-if="activeSubTab === 'overview'" class="animate-fade-in">
    
    <div class="grid grid-cols-1 gap-6">
      <!-- Hybrid Funnel Header - Full Width -->
      <div class="rounded-xl shadow-sm border border-gray-800 p-8 bg-black text-white relative overflow-hidden">
        <div class="absolute top-0 right-0 p-12 opacity-10">
          <GitMerge class="w-64 h-64" />
        </div>
        <h2 class="text-2xl font-bold tracking-tight mb-2">Performance do Funil Híbrido</h2>
        <p class="text-gray-400 max-w-lg mb-8 text-sm">
          Veja como seu conteúdo Inbound está impulsionando suas conversões Outbound. 
          Leads que engajam com conteúdo têm <span class="text-white font-bold">3x mais chances</span> de responder.
        </p>

        <div class="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10 select-none">
          
          <!-- Funnel Step 1 -->
          <div class="flex-1 w-full p-4 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <div class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Toques Inbound</div>
            <div class="text-3xl font-bold">{{ data.funnel.inboundTouch.toLocaleString() }}</div>
          </div>

          <ArrowRight class="w-5 h-5 text-gray-600 hidden md:block" />

          <!-- Funnel Step 2 -->
          <div class="flex-1 w-full p-4 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10 text-center">
             <div class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Toques Outbound</div>
             <div class="text-3xl font-bold">{{ data.funnel.outboundTouch.toLocaleString() }}</div>
          </div>

          <div class="flex flex-col items-center gap-1">
            <span class="text-xs font-semibold text-gray-300 bg-gray-700 px-2 py-0.5 rounded">{{ data.funnel.overlapped }} Sobreposições</span>
            <ArrowRight class="w-5 h-5 text-gray-600 hidden md:block" />
          </div>

          <!-- Funnel Step 3 -->
          <div class="flex-1 w-full p-4 rounded-lg bg-white text-black font-semibold text-center shadow-xl transform scale-105 border border-white">
             <div class="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Reuniões Agendadas</div>
             <div class="text-3xl font-bold">{{ data.funnel.meetingsBooked }}</div>
          </div>

        </div>
      </div>

      <!-- Metrics Dashboard - Full Width Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricsCard 
          title="Total de Leads"
          value="1.247"
          change="↑ 23%"
          trend="up"
          :icon="Users"
        />
        <MetricsCard 
          title="Taxa de Resposta"
          value="27%"
          change="↑ 12%"
          trend="up"
          :icon="MessageSquare"
        />
        <MetricsCard 
          title="Reuniões Agendadas"
          value="42"
          change="↑ 35%"
          trend="up"
          :icon="Calendar"
        />
        <MetricsCard 
          title="Taxa de Conversão"
          value="3.4%"
          change="↑ 8%"
          trend="up"
          :icon="Target"
        />
      </div>
    </div>
  </div>

  <div v-else-if="activeSubTab === 'planning'" class="animate-fade-in">
    
    <div class="grid grid-cols-1 gap-6">
      <!-- Lead Base Progress Funnel -->
      <div class="rounded-xl shadow-sm border border-gray-800 p-8 bg-black text-white relative overflow-hidden">
        <div class="absolute top-0 right-0 p-12 opacity-10">
          <Users class="w-64 h-64" />
        </div>
        <h2 class="text-2xl font-bold tracking-tight mb-2">Progresso da Base de Leads</h2>
        <p class="text-gray-400 max-w-lg mb-8 text-sm">
          Acompanhe o progresso de conexão com sua base semanal. 
          Mantenha um ritmo constante para <span class="text-white font-bold">maximizar conversões</span>.
        </p>

        <div class="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10 select-none">
          
          <!-- Step 1: Total Base -->
          <div class="flex-1 w-full p-4 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <div class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Base Total</div>
            <div class="text-3xl font-bold">850</div>
            <div class="text-[10px] text-gray-400 mt-1">Leads Segmentados</div>
          </div>

          <ArrowRight class="w-5 h-5 text-gray-600 hidden md:block" />

          <!-- Step 2: Connected -->
          <div class="flex-1 w-full p-4 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <div class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Conectados</div>
            <div class="text-3xl font-bold">275</div>
            <div class="text-[10px] text-gray-400 mt-1">32% da Base</div>
          </div>

          <ArrowRight class="w-5 h-5 text-gray-600 hidden md:block" />

          <!-- Step 3: Pending -->
          <div class="flex-1 w-full p-4 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <div class="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Pendentes</div>
            <div class="text-3xl font-bold">550</div>
            <div class="text-[10px] text-gray-400 mt-1">65% Restante</div>
          </div>

          <div class="flex flex-col items-center gap-1">
            <span class="text-xs font-semibold text-gray-300 bg-gray-700 px-2 py-0.5 rounded">25 Recusados</span>
            <ArrowRight class="w-5 h-5 text-gray-600 hidden md:block" />
          </div>

          <!-- Step 4: Expectation -->
          <div class="flex-1 w-full p-4 rounded-lg bg-white text-black font-semibold text-center shadow-xl transform scale-105 border border-white">
            <div class="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Previsão de Conclusão</div>
            <div class="text-3xl font-bold">22 dias</div>
            <div class="text-[10px] text-gray-500 mt-1">~25 convites/dia</div>
          </div>

        </div>
      </div>

      <!-- Timeline and Insights Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left: Vertical Action Timeline -->
      <div class="lg:col-span-2 glass-panel p-6">
        <div class="flex items-center justify-between mb-6">
          <h3 class="font-bold text-lg">Cronograma Estratégico Semanal</h3>
          <button class="text-xs font-medium text-gray-500 hover:text-black">Editar Agenda</button>
        </div>

        <div class="relative pl-4 space-y-8 before:absolute before:left-[23px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
          <div 
            v-for="item in data.timeline" 
            :key="item.id" 
            class="relative flex gap-6"
          >
            <!-- Timeline Dot -->
            <div 
              class="w-5 h-5 rounded-full border-[3px] z-10 flex-shrink-0 mt-0.5"
              :class="getTimelineIcon(item.type)"
            ></div>
            
            <div class="flex-1 -mt-1">
              <div class="flex justify-between items-start">
                <div class="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">{{ item.day }}</div>
                <div class="text-xs font-semibold" v-if="item.impact !== '-'">{{ item.impact }}</div>
              </div>
              
              <div class="bg-gray-50 p-3 rounded-lg border border-gray-100/50">
                <p class="text-sm font-medium text-gray-900">{{ item.action }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Campaign History -->
      <div class="glass-panel p-6">
        <h3 class="font-bold text-lg mb-6">Insights Semanais</h3>
        
        <div class="space-y-4">
          <div v-for="campaign in data.history" :key="campaign.id" class="p-4 rounded-xl border border-gray-100 hover:border-gray-300 transition-colors group cursor-pointer">
            <div class="flex justify-between items-start mb-2">
              <span class="text-xs font-semibold px-2 py-0.5 bg-gray-100 rounded text-gray-600 group-hover:bg-black group-hover:text-white transition-colors">
                {{ campaign.status === 'completed' ? 'Concluída' : campaign.status }}
              </span>
              <span class="text-sm font-bold text-gray-900">{{ campaign.roi }} ROI</span>
            </div>
            
            <h4 class="font-semibold text-gray-900 mb-1">{{ campaign.name }}</h4>
            <div class="flex items-center gap-1 text-xs text-gray-500">
              <Check class="w-3 h-3" />
              {{ campaign.leads }} Leads Qualificados Gerados
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>

  </div>

  <div v-else class="flex flex-col items-center justify-center p-20 text-center animate-fade-in">
    <SkeletonLoader :lines="3" width="w-64" class="mb-4" />
    <p class="text-gray-400 text-sm">Carregando módulo...</p>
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
