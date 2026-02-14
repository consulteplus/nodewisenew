<script setup>
import { ref, computed } from 'vue'
import { store } from '@/store'
import { Plus, Play, Pause, CheckCircle2, MoreHorizontal, Mail, ArrowRight } from 'lucide-vue-next'
import SequenceEditor from './SequenceEditor.vue'

const data = computed(() => store.outbound)
const sequences = computed(() => data.value.sequencesList)

// Editor State
const isEditorOpen = ref(false)
const editingSequence = ref(null)

const openEditor = (sequence = null) => {
  editingSequence.value = sequence
  isEditorOpen.value = true
}

const closeEditor = () => {
    isEditorOpen.value = false
    editingSequence.value = null
}

const saveSequence = (sequenceData) => {
    // Mock Save
    const index = sequences.value.findIndex(s => s.id === sequenceData.id)
    if (index !== -1) {
        sequences.value[index] = { ...sequences.value[index], ...sequenceData }
    } else {
        sequences.value.unshift({
            ...sequenceData,
            activeLeads: 0,
            openRate: 0,
            replyRate: 0,
            lastActivity: 'Agora'
        })
    }
    closeEditor()
}

const getStatusBadge = (status) => {
  switch(status) {
    case 'active': return 'bg-green-100 text-green-700 border-green-200';
    case 'paused': return 'bg-orange-50 text-orange-600 border-orange-100';
    case 'completed': return 'bg-gray-100 text-gray-500 border-gray-200';
    default: return 'bg-gray-50 text-gray-500';
  }
}
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease-out;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(20px);
  opacity: 0;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>

<template>
  <div class="h-full min-h-[600px] animate-fade-in relative">
    <!-- View: Sequence List -->
    <div v-if="!isEditorOpen" class="space-y-6 flex flex-col h-full">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold tracking-tight">Sequências</h2>
          <p class="text-sm text-gray-500">Gerencie suas campanhas de prospecção automatizadas.</p>
        </div>
        <button 
          @click="openEditor(null)"
          class="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm flex items-center gap-2"
        >
          <Plus class="w-4 h-4" />
          Nova Sequência
        </button>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div v-for="stat in ['Total Ativas', 'Enviados Hoje', 'Taxa Abertura', 'Taxa Resposta']" :key="stat" class="glass-panel p-4">
          <div class="text-xs font-medium text-gray-500 uppercase tracking-widest mb-1">{{ stat }}</div>
          <div class="text-2xl font-bold">{{ Math.floor(Math.random() * 100) }}{{ stat.includes('Taxa') ? '%' : '' }}</div>
        </div>
      </div>

      <!-- Sequences List -->
      <div class="glass-panel overflow-hidden flex-1">
        <table class="w-full text-left text-sm">
          <thead class="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
            <tr>
              <th class="px-6 py-4 w-1/3">Nome da Sequência</th>
              <th class="px-6 py-4">Status</th>
              <th class="px-6 py-4 text-center">Etapas</th>
              <th class="px-6 py-4 text-center">Leads Ativos</th>
              <th class="px-6 py-4 text-center">Abertura</th>
              <th class="px-6 py-4 text-center">Resposta</th>
              <th class="px-6 py-4 text-right">Última Ativ.</th>
              <th class="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr 
              v-for="seq in sequences" 
              :key="seq.id" 
              class="group hover:bg-gray-50 transition-colors cursor-pointer"
              @click="openEditor(seq)"
            >
              <td class="px-6 py-4">
                <div class="font-medium text-gray-900">{{ seq.name }}</div>
              </td>
              <td class="px-6 py-4">
                <span 
                  class="px-2 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 w-fit"
                  :class="getStatusBadge(seq.status)"
                >
                  <component 
                    :is="seq.status === 'active' ? Play : (seq.status === 'paused' ? Pause : CheckCircle2)" 
                    class="w-3 h-3"
                  />
                  {{ seq.status === 'active' ? 'Ativa' : (seq.status === 'paused' ? 'Pausada' : 'Concluída') }}
                </span>
              </td>
              <td class="px-6 py-4 text-center text-gray-500">{{ seq.steps }}</td>
              <td class="px-6 py-4 text-center text-gray-900 font-medium">{{ seq.activeLeads }}</td>
              <td class="px-6 py-4 text-center">
                <span class="text-xs bg-gray-100 px-2 py-1 rounded">{{ seq.openRate }}%</span>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded font-bold">{{ seq.replyRate }}%</span>
              </td>
              <td class="px-6 py-4 text-right text-gray-400 text-xs">{{ seq.lastActivity }}</td>
              <td class="px-6 py-4 text-right">
                <button class="p-2 text-gray-300 hover:text-black hover:bg-white rounded-lg transition-all" @click.stop>
                  <MoreHorizontal class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- View: Editor -->
    <Transition name="slide-up">
        <SequenceEditor 
            v-if="isEditorOpen"
            :sequence="editingSequence"
            @close="closeEditor"
            @save="saveSequence"
            class="z-10 absolute inset-0"
        />
    </Transition>
  </div>
</template>
