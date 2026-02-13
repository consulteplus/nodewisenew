<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { mockPipelineData } from '@/data/mock_pipeline'
import { Activity, Users, MessageSquare, Briefcase, Eye, Send, CheckCircle2, Flame } from 'lucide-vue-next'

const leads = ref(mockPipelineData.leads)
const activities = ref([])
const kpi = ref({ sent: 127, accepted: 43, replies: 12 })

// Pagination
import { computed } from 'vue'
const currentPage = ref(1)
const itemsPerPage = 5

const totalPages = computed(() => Math.ceil(leads.value.length / itemsPerPage))

const paginatedLeads = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return leads.value.map(lead => {
    // Dynamic Score Calculation
    if (lead.interactions) {
        const s = store.settings.leadScoring;
        const score = (lead.interactions.likes * s.like) + 
                      (lead.interactions.comments * s.comment) + 
                      (lead.interactions.replies * s.reply) + 
                      (lead.interactions.connection ? s.connection : 0);
        return { ...lead, score }
    }
    return lead
  }).slice(start, end)
})

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}

const getScoreColor = (score) => {
  if (score >= 70) return 'text-orange-500 bg-orange-50 border-orange-100'
  if (score >= 40) return 'text-green-600 bg-green-50 border-green-100'
  return 'text-gray-500 bg-gray-50 border-gray-100'
}

const activityTemplates = [
  { text: 'IA gerou um comentário para [Name]', icon: MessageSquare, color: 'text-blue-500' },
  { text: 'Pedido de conexão enviado para [Name]', icon: Send, color: 'text-purple-500' },
  { text: '[Name] visualizou seu perfil', icon: Eye, color: 'text-gray-500' },
  { text: '[Name] aceitou sua conexão', icon: CheckCircle2, color: 'text-green-500' }
]

const addActivity = () => {
  const randomLead = leads.value[Math.floor(Math.random() * leads.value.length)]
  const template = activityTemplates[Math.floor(Math.random() * activityTemplates.length)]
  
  activities.value.unshift({
    id: Date.now(),
    text: template.text.replace('[Name]', randomLead.name),
    icon: template.icon,
    color: template.color,
    time: 'Agora mesmo'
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
    // Simulate KPI growth occasionally
    if (Math.random() > 0.7) kpi.value.sent++
    if (Math.random() > 0.85) kpi.value.accepted++
  }, 4000)
})

onUnmounted(() => {
  clearInterval(interval)
})

import { store } from '@/store'

const revealLead = (id) => {
  const lead = leads.value.find(l => l.id === id)
  if (lead) lead.revealed = true
}
</script>

<template>
  <div class="h-full flex flex-col gap-6">
    <!-- KPIs -->
    <div class="grid grid-cols-3 gap-6">
      <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div class="flex justify-between items-start mb-4">
          <div class="p-2 bg-blue-50 rounded-lg text-blue-600">
            <Send class="w-5 h-5" />
          </div>
          <span class="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded">+12%</span>
        </div>
        <div class="text-3xl font-bold mb-1">{{ kpi.sent }}</div>
        <div class="text-xs text-gray-500">Conexões Enviadas</div>
      </div>
      
      <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div class="flex justify-between items-start mb-4">
          <div class="p-2 bg-purple-50 rounded-lg text-purple-600">
            <Users class="w-5 h-5" />
          </div>
          <span class="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded">+5%</span>
        </div>
        <div class="text-3xl font-bold mb-1">{{ Math.round((kpi.accepted / kpi.sent) * 100) }}%</div>
        <div class="text-xs text-gray-500">Taxa de Aceite</div>
      </div>

      <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div class="flex justify-between items-start mb-4">
          <div class="p-2 bg-orange-50 rounded-lg text-orange-600">
            <MessageSquare class="w-5 h-5" />
          </div>
          <span class="text-xs text-gray-400 font-medium">Novo</span>
        </div>
        <div class="text-3xl font-bold mb-1">{{ kpi.replies }}</div>
        <div class="text-xs text-gray-500">Leads Quentes (Respostas)</div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-6 flex-1 min-h-0">
      <!-- Live Feed -->
      <div class="col-span-1 bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col">
        <div class="p-4 border-b border-gray-100 bg-gray-50/50">
          <h3 class="font-bold text-sm flex items-center gap-2">
            <Activity class="w-4 h-4 text-gray-500" />
            Feed de Atividades
          </h3>
        </div>
        <div class="flex-1 overflow-hidden p-4 space-y-4">
           <TransitionGroup name="list" tag="div" class="space-y-3">
             <div 
               v-for="activity in activities" 
               :key="activity.id"
               class="flex gap-3 items-start p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
             >
               <component :is="activity.icon" :class="['w-4 h-4 mt-0.5', activity.color]" />
               <div>
                 <p class="text-xs text-gray-800 font-medium leading-normal">{{ activity.text }}</p>
                 <span class="text-[10px] text-gray-400">{{ activity.time }}</span>
               </div>
             </div>
           </TransitionGroup>
        </div>
      </div>

      <!-- Validated Leads Table -->
      <div class="col-span-2 bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col">
        <div class="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
          <h3 class="font-bold text-sm flex items-center gap-2">
            <Briefcase class="w-4 h-4 text-gray-500" />
            Leads Validados
          </h3>
          <span class="text-xs text-gray-500">{{ leads.length }} encontrados</span>
        </div>
        
        <div class="flex-1 overflow-y-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-gray-50/50 sticky top-0 text-xs text-gray-500 font-medium uppercase tracking-wider">
              <tr>
                <th class="p-4 font-medium">Lead</th>
                <th class="p-4 font-medium">Cargo</th>
                <th class="p-4 font-medium">Score</th>
                <th class="p-4 font-medium">Contato</th>
                <th class="p-4 font-medium text-right">Ação</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-50">
              <tr v-for="lead in paginatedLeads" :key="lead.id" class="group hover:bg-gray-50/50">
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <img :src="lead.avatar" class="w-8 h-8 rounded-full bg-gray-200" />
                    <span class="text-sm font-medium">{{ lead.name }}</span>
                  </div>
                </td>
                <td class="p-4">
                  <div class="text-xs font-medium">{{ lead.role }}</div>
                  <div class="text-[10px] text-gray-400">{{ lead.company }}</div>
                </td>
                <td class="p-4">
                   <div 
                      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border"
                      :class="getScoreColor(lead.score || 0)"
                   >
                      <Flame v-if="(lead.score || 0) >= 70" class="w-3 h-3" />
                      {{ lead.score || 0 }}
                   </div>
                </td>
                <td class="p-4">
                  <div v-if="lead.revealed" class="text-xs">
                    <div class="text-gray-900">{{ lead.email }}</div>
                    <div class="text-gray-500">{{ lead.phone }}</div>
                  </div>
                  <div v-else class="blur-sm select-none opacity-50 text-xs">
                    contact@hidden.com <br>
                    +55 11 99999-9999
                  </div>
                </td>
                <td class="p-4 text-right">
                  <button 
                     v-if="!lead.revealed"
                     @click="revealLead(lead.id)"
                     class="text-xs font-semibold text-blue-600 hover:text-blue-800 border border-blue-100 hover:border-blue-200 px-3 py-1.5 rounded-lg transition-all"
                  >
                    Ver Dados
                  </button>
                  <span v-else class="text-xs text-green-600 font-medium px-3">Revelado</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="px-4 py-3 border-t border-gray-50 flex justify-between items-center text-xs text-gray-500 bg-white">
          <span>Mostrando {{ (currentPage - 1) * itemsPerPage + 1 }}-{{ Math.min(currentPage * itemsPerPage, leads.length) }} de {{ leads.length }}</span>
          <div class="flex gap-2">
              <button 
                  @click="prevPage" 
                  :disabled="currentPage === 1"
                  class="px-2 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                  Anterior
              </button>
              <div class="flex items-center px-1 font-medium">
                  {{ currentPage }} / {{ totalPages }}
              </div>
              <button 
                  @click="nextPage" 
                  :disabled="currentPage === totalPages"
                  class="px-2 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                  Próximo
              </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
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
