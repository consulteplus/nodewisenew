<script setup>
import { ref, computed } from 'vue'
import { ArrowLeft, Plus, Trash2, GripVertical, Clock, Save, Mail, Eye, ThumbsUp, MessageSquare, UserPlus, Send } from 'lucide-vue-next'

const props = defineProps({
  sequence: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'save'])

const formData = ref({
  name: props.sequence?.name || 'Nova Sequência',
  status: props.sequence?.status || 'paused',
  steps: props.sequence?.stepsList?.map(s => ({
    ...s,
    type: s.type || 'email' // Default for existing data
  })) || [
    { id: 1, type: 'visit', subject: '', body: '', delay: '0 dias' }
  ]
})

const activeStepId = ref(formData.value.steps[0]?.id)

const activeStep = computed(() => {
  return formData.value.steps.find(s => s.id === activeStepId.value) || formData.value.steps[0]
})

const stepTypes = {
    'visit': { label: 'Visitar Perfil', icon: Eye, color: 'text-blue-500', bg: 'bg-blue-50' },
    'like': { label: 'Curtir Post', icon: ThumbsUp, color: 'text-pink-500', bg: 'bg-pink-50' },
    'comment': { label: 'Comentar', icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-50' },
    'connect': { label: 'Conexão', icon: UserPlus, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    'message': { label: 'Mensagem', icon: Send, color: 'text-green-500', bg: 'bg-green-50' },
    'email': { label: 'Email', icon: Mail, color: 'text-gray-500', bg: 'bg-gray-50' }
}

const addStep = () => {
  const newId = Math.max(...formData.value.steps.map(s => s.id), 0) + 1
  formData.value.steps.push({
    id: newId,
    type: 'message', // Default new step
    subject: '',
    body: '',
    delay: '1 dia'
  })
  activeStepId.value = newId
}

const removeStep = (id) => {
  if (formData.value.steps.length <= 1) return
  const index = formData.value.steps.findIndex(s => s.id === id)
  formData.value.steps.splice(index, 1)
  if (activeStepId.value === id) {
    activeStepId.value = formData.value.steps[Math.max(0, index - 1)].id
  }
}

const save = () => {
  emit('save', {
    ...props.sequence,
    ...formData.value,
    id: props.sequence?.id || Date.now(),
    steps: formData.value.steps.length
  })
}
</script>

<template>
  <div class="h-full flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
    <!-- Header -->
    <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
      <div class="flex items-center gap-4">
        <button @click="$emit('close')" class="p-1.5 hover:bg-white rounded-md transition-all text-gray-500 hover:text-black border border-transparent hover:border-gray-200">
          <ArrowLeft class="w-4 h-4" />
        </button>
        <div class="flex flex-col">
            <input 
                v-model="formData.name"
                class="font-bold text-lg bg-transparent border-none p-0 focus:ring-0 text-gray-900 placeholder-gray-400"
                placeholder="Nome da Sequência"
            />
            <div class="flex items-center gap-2 text-xs text-gray-500">
                <span class="w-2 h-2 rounded-full" :class="formData.status === 'active' ? 'bg-green-500' : 'bg-orange-400'"></span>
                {{ formData.status === 'active' ? 'Ativa' : 'Pausada' }}
            </div>
        </div>
      </div>
      <div class="flex items-center gap-3">
         <select v-model="formData.status" class="text-sm bg-white border-gray-200 rounded-lg focus:ring-black focus:border-black">
             <option value="active">Ativa</option>
             <option value="paused">Pausada</option>
         </select>
         <button @click="save" class="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors flex items-center gap-2">
            <Save class="w-4 h-4" />
            Salvar
         </button>
      </div>
    </div>

    <!-- Body -->
    <div class="flex-1 flex overflow-hidden">
        <!-- Sidebar: Steps List -->
        <div class="w-1/3 border-r border-gray-100 bg-gray-50/30 flex flex-col">
            <div class="p-4 flex justify-between items-center border-b border-gray-100">
                <h4 class="font-medium text-sm text-gray-700">Etapas</h4>
                <button @click="addStep" class="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-black transition-colors">
                    <Plus class="w-4 h-4" />
                </button>
            </div>
            <div class="flex-1 overflow-y-auto p-3 space-y-2">
                <div 
                    v-for="(step, index) in formData.steps" 
                    :key="step.id"
                    @click="activeStepId = step.id"
                    class="group flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer"
                    :class="activeStepId === step.id ? 'bg-white border-black shadow-sm' : 'bg-transparent border-transparent hover:bg-white hover:border-gray-200'"
                >
                    <div class="text-gray-400 cursor-move">
                        <GripVertical class="w-4 h-4" />
                    </div>
                    
                    <!-- Type Icon -->
                    <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0" :class="stepTypes[step.type]?.bg || 'bg-gray-100'">
                        <component :is="stepTypes[step.type]?.icon || Mail" class="w-4 h-4" :class="stepTypes[step.type]?.color || 'text-gray-500'" />
                    </div>

                    <div class="flex-1 min-w-0">
                        <div class="flex justify-between items-center mb-1">
                            <span class="text-xs font-bold uppercase tracking-wider text-gray-500">Dia {{ index + 1 }}</span>
                            <button @click.stop="removeStep(step.id)" class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity">
                                <Trash2 class="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <div class="text-sm font-medium truncate text-gray-900">{{ stepTypes[step.type]?.label }}</div>
                        <div class="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <Clock class="w-3 h-3" /> {{ step.delay }}
                            <span v-if="step.waitForConnection" class="ml-2 flex items-center gap-1 text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                                <UserPlus class="w-3 h-3" /> Se Conectado
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Main: Step Editor -->
        <div class="flex-1 flex flex-col overflow-y-auto bg-white" v-if="activeStep">
            <div class="p-6 space-y-6">
                <!-- Action Type & Delay Row -->
                <div class="flex gap-4">
                    <div class="space-y-2 flex-1">
                        <label class="text-sm font-medium text-gray-700">Tipo de Ação</label>
                        <select v-model="activeStep.type" class="w-full p-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-1 focus:ring-black/10">
                            <option v-for="(config, key) in stepTypes" :key="key" :value="key">
                                {{ config.label }}
                            </option>
                        </select>
                    </div>
                    <div class="space-y-2 flex-1">
                        <label class="text-sm font-medium text-gray-700">Atraso</label>
                        <select v-model="activeStep.delay" class="w-full p-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-1 focus:ring-black/10">
                            <option>Imediato</option>
                            <option>1 dia</option>
                            <option>2 dias</option>
                            <option>3 dias</option>
                            <option>1 semana</option>
                        </select>
                    </div>
                </div>

                <div class="pt-4 border-t border-gray-100">
                    
                    <!-- Content Fields based on Type -->
                    
                    <!-- No Content needed for Visit/Like -->
                    <div v-if="['visit', 'like'].includes(activeStep.type)" class="text-center py-10 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <component :is="stepTypes[activeStep.type].icon" class="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p class="text-sm">Esta ação será executada automaticamente pelo agente.</p>
                        <p class="text-xs mt-1">Nenhuma configuração adicional necessária.</p>
                    </div>

                    <!-- Connect Note -->
                    <div v-else-if="activeStep.type === 'connect'" class="space-y-2">
                        <label class="text-sm font-medium text-gray-700">Nota de Conexão (Opcional)</label>
                        <textarea 
                             v-model="activeStep.body"
                             rows="4"
                             class="w-full p-4 bg-gray-50 border-none rounded-lg text-sm focus:ring-1 focus:ring-black/10 resize-none"
                             placeholder="Olá {{nome}}, gostaria de conectar..."
                             maxlength="300"
                        ></textarea>
                        <div class="text-xs text-gray-500 text-right">Max 300 caracteres</div>
                    </div>

                    <!-- Comment Prompt -->
                    <div v-else-if="activeStep.type === 'comment'" class="space-y-2">
                        <label class="text-sm font-medium text-gray-700">Instrução para a IA (Prompt)</label>
                        <textarea 
                             v-model="activeStep.body"
                             rows="4"
                             class="w-full p-4 bg-gray-50 border-none rounded-lg text-sm focus:ring-1 focus:ring-black/10 resize-none"
                             placeholder="Ex: Concorde com o ponto principal e faça uma pergunta sobre..."
                        ></textarea>
                    </div>

                    <!-- Message / Email -->
                    <div v-else class="space-y-4">
                        <div class="flex items-center gap-2 mb-2" v-if="activeStep.type === 'message'">
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" v-model="activeStep.waitForConnection" class="sr-only peer">
                                <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-black/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-black"></div>
                                <span class="ml-2 text-sm font-medium text-gray-700">Aguardar Aceitação de Conexão</span>
                            </label>
                        </div>

                        <div class="space-y-2" v-if="activeStep.type === 'email'">
                            <label class="text-sm font-medium text-gray-700">Assunto</label>
                            <input 
                                v-model="activeStep.subject"
                                class="w-full p-3 bg-gray-50 border-none rounded-lg text-sm focus:ring-1 focus:ring-black/10"
                                placeholder="Assunto do email..."
                            />
                        </div>
                        
                        <div class="space-y-2">
                             <label class="text-sm font-medium text-gray-700">Mensagem</label>
                             <textarea 
                                 v-model="activeStep.body"
                                 rows="15"
                                 class="w-full p-4 bg-gray-50 border-none rounded-lg text-sm focus:ring-1 focus:ring-black/10 resize-none font-mono"
                                 placeholder="Escreva sua mensagem aqui... Use {{nome}} para personalizar."
                             ></textarea>
                             <div class="text-xs text-gray-500 text-right">
                                Variáveis disponíveis: {{nome}}, {{empresa}}, {{cargo}}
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
  animation: fadeIn 0.3s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
