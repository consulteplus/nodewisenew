<script setup>
import { ref, computed } from 'vue'
import { ArrowLeft, Image, FileText, Calendar, Clock, CheckCircle, RefreshCw } from 'lucide-vue-next'
import { store } from '@/store'

const props = defineProps({
  post: {
    type: Object,
    default: null
  },
  mode: {
    type: String,
    default: 'create' // 'create' | 'edit' | 'view'
  }
})

const emit = defineEmits(['close', 'save', 'edit'])

const formData = ref({
  content: props.post?.content || '',
  date: props.post?.date || '',
  format: props.post?.format || 'Texto + Imagem',
  approvalStatus: props.post?.approvalStatus || 'pending',
  targetSequenceId: props.post?.targetSequenceId || null
})

const isViewMode = computed(() => props.mode === 'view')
const title = computed(() => {
  if (props.mode === 'create') return 'Criar Novo Post'
  if (props.mode === 'edit') return 'Editar Post'
  return 'Visualizar Post'
})

const activeSequences = computed(() => {
  return store.outbound.sequencesList.filter(s => s.status === 'active')
})

const save = () => {
  emit('save', {
    ...props.post,
    ...formData.value,
    id: props.post?.id || Date.now()
  })
}
</script>

<template>
  <div class="h-full flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
    <!-- Header -->
    <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
      <div class="flex items-center gap-3">
        <button @click="$emit('close')" class="p-1.5 hover:bg-white rounded-md transition-all text-gray-500 hover:text-black border border-transparent hover:border-gray-200">
          <ArrowLeft class="w-4 h-4" />
        </button>
        <h3 class="font-bold text-lg">{{ title }}</h3>
      </div>
    </div>

    <!-- Body -->
    <div class="flex-1 p-6 space-y-6 overflow-y-auto">
      <!-- Content Input -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-gray-700">Conteúdo</label>
        <textarea 
          v-model="formData.content"
          :disabled="isViewMode"
          rows="12"
          class="w-full p-4 bg-gray-50 border-none rounded-xl focus:ring-1 focus:ring-black/10 resize-none outline-none text-sm transition-all"
          placeholder="No que você está pensando?"
        ></textarea>
      </div>

      <!-- Metadata Inputs -->
      <div class="grid grid-cols-2 gap-6">
        <div class="space-y-2">
           <label class="text-sm font-medium text-gray-700">Formato</label>
           <div class="relative">
              <FileText v-if="!isViewMode" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select 
                v-model="formData.format"
                :disabled="isViewMode"
                class="w-full pl-9 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm appearance-none outline-none focus:ring-1 focus:ring-black/10"
              >
                <option>Texto + Imagem</option>
                <option>Carrossel</option>
                <option>Vídeo</option>
                <option>Artigo</option>
              </select>
           </div>
        </div>

        <div class="space-y-2">
           <label class="text-sm font-medium text-gray-700">Agendamento</label>
           <div class="relative">
              <Calendar v-if="!isViewMode" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                v-model="formData.date"
                :disabled="isViewMode"
                type="text"
                class="w-full pl-9 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm outline-none focus:ring-1 focus:ring-black/10"
                placeholder="Ex: Amanhã, 10:00"
              />
           </div>
        </div>

        <div class="space-y-2">
           <label class="text-sm font-medium text-gray-700">Status</label>
           <div class="relative">
              <CheckCircle v-if="!isViewMode" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select 
                v-model="formData.approvalStatus"
                :disabled="isViewMode"
                class="w-full pl-9 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm appearance-none outline-none focus:ring-1 focus:ring-black/10"
              >
                <option value="pending">Pendente</option>
                <option value="approved">Aprovado</option>
                <option value="rejected">Rejeitado</option>
              </select>
           </div>
        </div>

        <div class="space-y-2">
           <label class="text-sm font-medium text-gray-700">Fluxo de Engajamento</label>
           <div class="relative">
              <RefreshCw v-if="!isViewMode" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select 
                v-model="formData.targetSequenceId"
                :disabled="isViewMode"
                class="w-full pl-9 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm appearance-none outline-none focus:ring-1 focus:ring-black/10"
              >
                <option :value="null">Nenhum (Apenas Postar)</option>
                <option v-for="seq in activeSequences" :key="seq.id" :value="seq.id">
                  {{ seq.name }} ({{ seq.steps }} passos)
                </option>
              </select>
           </div>
           <p class="text-xs text-gray-500">Leads que interagirem entrarão neste fluxo.</p>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
      <button 
        @click="$emit('close')"
        class="px-4 py-2 text-sm font-medium text-gray-600 hover:text-black hover:bg-white border border-transparent hover:border-gray-200 rounded-lg transition-all"
      >
        {{ isViewMode ? 'Voltar' : 'Cancelar' }}
      </button>
      
      <button 
        v-if="isViewMode"
        @click="$emit('edit')"
        class="px-6 py-2 text-sm font-bold text-black border border-gray-200 bg-white hover:bg-gray-50 rounded-lg transition-transform active:scale-95 shadow-sm"
      >
        Editar
      </button>

      <button 
        v-if="!isViewMode"
        @click="save"
        class="px-6 py-2 text-sm font-bold text-white bg-black rounded-lg hover:bg-gray-800 transition-transform active:scale-95 shadow-sm"
      >
        Salvar Post
      </button>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
