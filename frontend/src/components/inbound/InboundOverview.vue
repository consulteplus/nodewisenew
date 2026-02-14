<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { store } from '@/store'
import { TrendingUp, Activity, Users, Eye, Heart, MessageCircle, RotateCcw } from 'lucide-vue-next'

const data = computed(() => store.inbound)

// Real-time Simulation State
const liveMetrics = ref({
  reach: data.value.metrics.reach.value,
  visits: data.value.metrics.visits.value
})

const activities = ref([])
const activityTemplates = [
  { text: 'Alguém visualizou seu perfil', icon: Eye, color: 'text-gray-500' },
  { text: 'Novo like no seu post recente', icon: Heart, color: 'text-red-500' },
  { text: 'Alguém comentou: "Ótimo insight!"', icon: MessageCircle, color: 'text-blue-500' },
  { text: 'Novo seguidor: Recrutador Tech', icon: Users, color: 'text-green-500' }
]

const addActivity = () => {
  const template = activityTemplates[Math.floor(Math.random() * activityTemplates.length)]
  activities.value.unshift({
    id: Date.now(),
    text: template.text,
    icon: template.icon,
    color: template.color,
    time: 'Just now'
  })
  if (activities.value.length > 5) activities.value.pop()
}

let interval
onMounted(() => {
  // Initial fill
  addActivity()
  addActivity()
  
  interval = setInterval(() => {
    addActivity()
    // Simulate metric growth
    if (Math.random() > 0.6) liveMetrics.value.reach += Math.floor(Math.random() * 5)
    if (Math.random() > 0.8) liveMetrics.value.visits += 1
  }, 3000)
})

onUnmounted(() => clearInterval(interval))
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Header with Reset -->
    <div class="flex justify-end">
        <button 
            @click="store.resetPipeline()"
            class="text-xs text-gray-400 hover:text-red-500 border border-transparent hover:border-red-200 px-3 py-1 rounded transition-all flex items-center gap-1"
        >
            <RotateCcw class="w-3 h-3" />
            Reset Demo
        </button>
    </div>

    <!-- Live Metrics -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="glass-panel p-6 relative overflow-hidden">
        <div class="absolute top-0 right-0 p-4 opacity-5">
          <Eye class="w-24 h-24" />
        </div>
        <div class="flex justify-between items-start mb-2">
          <div class="text-sm font-medium text-gray-500">Alcance Total</div>
          <span class="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded flex items-center gap-1">
            <TrendingUp class="w-3 h-3" /> +12%
          </span>
        </div>
        <div class="text-3xl font-bold tracking-tight">{{ liveMetrics.reach.toLocaleString() }}</div>
      </div>

      <div class="glass-panel p-6 relative overflow-hidden">
        <div class="absolute top-0 right-0 p-4 opacity-5">
          <Users class="w-24 h-24" />
        </div>
        <div class="flex justify-between items-start mb-2">
          <div class="text-sm font-medium text-gray-500">Visitas ao Perfil</div>
          <span class="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded flex items-center gap-1">
            <TrendingUp class="w-3 h-3" /> +5%
          </span>
        </div>
        <div class="text-3xl font-bold tracking-tight">{{ liveMetrics.visits.toLocaleString() }}</div>
      </div>

      <div class="glass-panel p-6 relative overflow-hidden">
        <div class="absolute top-0 right-0 p-4 opacity-5">
          <Activity class="w-24 h-24" />
        </div>
         <div class="flex justify-between items-start mb-2">
          <div class="text-sm font-medium text-gray-500">Pontuação SSI</div>
        </div>
        <div class="flex items-baseline gap-2">
            <span class="text-3xl font-bold tracking-tight">{{ data.ssi.current }}</span>
            <span class="text-sm text-gray-400">/ 100</span>
        </div>
        <div class="w-full h-1 bg-gray-100 rounded-full mt-4 overflow-hidden">
          <div class="h-full bg-black rounded-full" :style="{ width: data.ssi.current + '%' }"></div>
        </div>
      </div>
    </div>

    <!-- Live Feed & Insights -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Live Feed -->
      <div class="lg:col-span-2 glass-panel p-0 overflow-hidden flex flex-col">
        <div class="p-4 border-b border-gray-100 bg-gray-50/50">
           <h3 class="font-bold text-sm flex items-center gap-2">
            <Activity class="w-4 h-4 text-gray-500" />
            Feed de Engajamento em Tempo Real
          </h3>
        </div>
        <div class="p-4 space-y-3">
           <TransitionGroup name="list" tag="div" class="space-y-3">
             <div 
               v-for="activity in activities" 
               :key="activity.id"
               class="flex gap-3 items-center p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
             >
               <component :is="activity.icon" :class="['w-4 h-4', activity.color]" />
               <div class="flex-1">
                 <p class="text-sm text-gray-800 font-medium">{{ activity.text }}</p>
               </div>
               <span class="text-[10px] text-gray-400 whitespace-nowrap">{{ activity.time }}</span>
             </div>
           </TransitionGroup>
        </div>
      </div>

      <!-- Quick Actions -->
       <div class="space-y-6">
        <div class="glass-panel p-6 bg-gradient-to-br from-blue-900 to-black text-white">
          <h4 class="font-semibold mb-2">Post Viral Detectado</h4>
          <p class="text-xs text-blue-200 mb-4">Seu post sobre "Agentes de IA" está em alta. Impulsione agora para alcançar +10k pessoas.</p>
          <button class="w-full py-2 bg-white text-black text-xs font-bold rounded-lg hover:bg-blue-50 transition-colors">
            Impulsionar Post 🚀
          </button>
        </div>

        <div class="glass-panel p-6">
            <h4 class="font-semibold text-sm mb-4">Estratégia Ativa</h4>
            <div class="flex items-center gap-3 mb-3">
                <div class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-xs">IA</div>
                <div>
                    <div class="text-sm font-medium">Série Liderança em IA</div>
                    <div class="text-xs text-gray-500">Post 3/5 • Ativo</div>
                </div>
            </div>
            <div class="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div class="h-full bg-blue-500 rounded-full" style="width: 60%"></div>
            </div>
        </div>

        <!-- Trending News -->
        <div class="glass-panel p-6">
            <div class="flex justify-between items-center mb-4">
                <h4 class="font-semibold text-sm flex items-center gap-2">
                    <TrendingUp class="w-4 h-4 text-orange-500" />
                    Em Alta
                </h4>
                <a href="#" class="text-[10px] text-blue-600 font-medium hover:underline">Ver tudo</a>
            </div>
            
            <div class="space-y-4">
                <div v-for="news in data.trendingNews" :key="news.id" class="group cursor-pointer">
                    <div class="flex gap-3">
                        <img :src="news.image" class="w-12 h-12 rounded-lg object-cover bg-gray-100 flex-shrink-0" />
                        <div>
                            <div class="text-xs font-semibold text-orange-600 mb-0.5">{{ news.source }}</div>
                            <h5 class="text-xs font-medium text-gray-900 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">{{ news.title }}</h5>
                            <div class="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                                <Eye class="w-3 h-3" /> {{ news.views }} visualizações
                            </div>
                        </div>
                    </div>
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

.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
