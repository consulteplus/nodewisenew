<script setup>
import { store } from '@/store'
import { ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-vue-next'

const steps = [
  { id: 1, title: 'Visitar Perfil', desc: 'Toque suave para aumentar visibilidade', active: true },
  { id: 2, title: 'Curtir Último Post', desc: 'Engajar com o conteúdo do lead', active: true },
  { id: 3, title: 'Comentar', desc: 'Comentário contextual gerado por IA', active: true, preview: 'Ótimo ponto sobre as tendências de mercado, [Nome]!' },
  { id: 4, title: 'Enviar Pedido de Conexão', desc: 'Nota personalizada baseada em interesses comuns', active: true },
  { id: 5, title: 'Mensagem de Follow-up', desc: 'Se aceito, enviar proposta de valor', active: true },
]

const handleNext = () => {
  store.setPipelineStep(9)
}
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="text-center mb-8">
      <h2 class="text-2xl font-bold mb-2">Revise sua sequência de automação</h2>
      <p class="text-gray-500">Executarei estes passos para cada lead qualificado.</p>
    </div>

    <div class="max-w-md mx-auto w-full flex-1 relative">
      <div class="absolute left-6 top-4 bottom-4 w-0.5 bg-gray-100"></div>

      <div class="space-y-6">
        <div 
          v-for="(step, index) in steps" 
          :key="step.id"
          class="relative flex gap-4 group"
        >
          <!-- Checkbox/Circle -->
          <div class="relative z-10 w-12 flex justify-center">
            <div 
              class="w-6 h-6 rounded-full border-2 flex items-center justify-center bg-white transition-colors cursor-pointer"
              :class="step.active ? 'border-black bg-gray-50' : 'border-gray-300'"
              @click="step.active = !step.active"
            >
              <CheckCircle2 v-if="step.active" class="w-4 h-4 text-blue-600" />
            </div>
          </div>

          <!-- Content -->
          <div class="flex-1 pt-0.5">
             <div class="flex items-center justify-between">
                <h3 class="font-semibold text-gray-900">{{ step.title }}</h3>
                <span class="text-xs text-gray-400 font-mono">Dia {{ index + 1 }}</span>
             </div>
             <p class="text-sm text-gray-500">{{ step.desc }}</p>

             <!-- Hover Preview -->
             <div v-if="step.preview" class="mt-2 hidden group-hover:block transition-all animate-fade-in-up">
               <div class="bg-gray-800 text-white text-xs p-3 rounded-lg shadow-lg relative max-w-xs">
                 <div class="absolute -top-1 left-4 w-2 h-2 bg-gray-800 transform rotate-45"></div>
                 "{{ step.preview }}"
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-8 flex justify-between">
      <button 
        @click="store.setPipelineStep(7)"
        class="text-gray-500 hover:text-black px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 font-medium"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Voltar</span>
      </button>

      <button 
        @click="handleNext"
        class="bg-black text-white px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
      >
        <span>Revisar Conteúdo</span>
        <ArrowRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<style scoped>
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up {
  animation: fadeInUp 0.2s ease-out forwards;
}
</style>
