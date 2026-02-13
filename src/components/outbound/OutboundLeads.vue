<script setup>
import { computed, ref } from 'vue'
import { store } from '@/store'
import { Filter, Search, User, Briefcase, MapPin, MoreHorizontal, Download, Flame } from 'lucide-vue-next'
import LeadBadge from '@/components/LeadBadge.vue'

const data = computed(() => store.outbound)
const leads = computed(() => data.value.leadsList)
const activeFilter = ref('todos') // 'todos' | 'contatado' | 'respondido'

const filteredLeads = computed(() => {
  if (activeFilter.value === 'todos') return leads.value
  return leads.value.filter(l => l.status.toLowerCase() === activeFilter.value)
})

// Pagination
const currentPage = ref(1)
const itemsPerPage = 7

const totalPages = computed(() => Math.ceil(filteredLeads.value.length / itemsPerPage))

const paginatedLeads = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredLeads.value.slice(start, end)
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

const getStatusColor = (status) => {
  switch(status.toLowerCase()) {
    case 'respondido': return 'bg-green-100 text-green-700'
    case 'contatado': return 'bg-blue-50 text-blue-600'
    case 'interessado': return 'bg-purple-50 text-purple-600'
    case 'novo': return 'bg-gray-100 text-gray-500'
    default: return 'bg-gray-50 text-gray-500'
  }
}
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <!-- Header & Tools -->
    <div class="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
      <div class="flex items-center gap-4">
        <h2 class="text-lg font-bold">Leads</h2>
        <div class="h-6 w-[1px] bg-gray-200"></div>
        <div class="flex gap-2">
            <button 
                @click="activeFilter = 'todos'"
                class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                :class="activeFilter === 'todos' ? 'bg-black text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'"
            >Todos</button>
            <button 
                @click="activeFilter = 'contatado'"
                class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                :class="activeFilter === 'contatado' ? 'bg-black text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'"
            >Contatados</button>
            <button 
                @click="activeFilter = 'respondido'"
                class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                :class="activeFilter === 'respondido' ? 'bg-black text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'"
            >Respondidos</button>
        </div>
      </div>
      
      <div class="flex items-center gap-3">
        <div class="relative group">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-black transition-colors" />
            <input 
                type="text" 
                placeholder="Buscar leads..." 
                class="pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm w-64 focus:ring-1 focus:ring-black/10 focus:bg-white transition-all outline-none"
            />
        </div>
        <button class="p-2 text-gray-500 hover:text-black hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">
            <Filter class="w-4 h-4" />
        </button>
        <button class="p-2 text-gray-500 hover:text-black hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">
            <Download class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Leads Table -->
    <div class="glass-panel overflow-hidden">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
          <tr>
            <th class="px-6 py-3 w-10">
                <input type="checkbox" class="rounded border-gray-300 text-black focus:ring-black" />
            </th>
            <th class="px-6 py-3">Nome</th>
            <th class="px-6 py-3">Score</th>
            <th class="px-6 py-3">Empresa</th>
            <th class="px-6 py-3">Status</th>
            <th class="px-6 py-3">Localização</th>
            <th class="px-6 py-3 text-right">Último Contato</th>
            <th class="px-6 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-50">
          <tr v-for="lead in paginatedLeads" :key="lead.id" class="group hover:bg-gray-50 transition-colors">
            <td class="px-6 py-4">
                <input type="checkbox" class="rounded border-gray-300 text-black focus:ring-black" />
            </td>
            <td class="px-6 py-4">
              <div class="flex items-center gap-2">
                <div class="font-medium text-gray-900">{{ lead.name }}</div>
                <LeadBadge v-if="(lead.score || 0) >= 70" type="hot" :score="lead.score" />
                <LeadBadge v-else-if="lead.status.toLowerCase() === 'respondido'" type="replied" />
                <LeadBadge v-else-if="lead.status.toLowerCase() === 'contatado'" type="connected" />
                <LeadBadge v-else-if="lead.status.toLowerCase() === 'interessado'" type="interested" />
                <LeadBadge v-else-if="lead.status.toLowerCase() === 'novo'" type="new" />
              </div>
            </td>
            <td class="px-6 py-4">
                <div 
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border"
                  :class="getScoreColor(lead.score || 0)"
                >
                  <Flame v-if="(lead.score || 0) >= 70" class="w-3 h-3" />
                  {{ lead.score || 0 }}
                </div>
            </td>
            <td class="px-6 py-4 flex items-center gap-2">
                <div class="w-6 h-6 bg-gray-100 rounded flex items-center justify-center text-xs font-bold text-gray-500">{{ lead.company.charAt(0) }}</div>
                <span class="text-gray-700">{{ lead.company }}</span>
            </td>
            <td class="px-6 py-4">
              <span 
                class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border border-transparent"
                :class="getStatusColor(lead.status)"
              >
                {{ lead.status }}
              </span>
            </td>
            <td class="px-6 py-4 text-gray-500">
                <div class="flex items-center gap-1.5">
                    <MapPin class="w-3 h-3" /> {{ lead.location }}
                </div>
            </td>
            <td class="px-6 py-4 text-right text-gray-500 text-xs">{{ lead.lastContact }}</td>
            <td class="px-6 py-4 text-right">
              <button class="p-1 text-gray-300 hover:text-black hover:bg-white rounded transition-all">
                <MoreHorizontal class="w-4 h-4" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <!-- Pagination -->
      <div class="px-6 py-4 border-t border-gray-50 flex justify-between items-center text-xs text-gray-500">
        <span>Mostrando {{ (currentPage - 1) * itemsPerPage + 1 }}-{{ Math.min(currentPage * itemsPerPage, filteredLeads.length) }} de {{ filteredLeads.length }} leads</span>
        <div class="flex gap-2">
            <button 
                @click="prevPage" 
                :disabled="currentPage === 1"
                class="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                Anterior
            </button>
            <div class="flex items-center px-2 font-medium">
                {{ currentPage }} / {{ totalPages }}
            </div>
            <button 
                @click="nextPage" 
                :disabled="currentPage === totalPages"
                class="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                Próximo
            </button>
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
