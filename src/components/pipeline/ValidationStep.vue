<script setup>
import { store } from '@/store'
import { mockPipelineData } from '@/data/mock_pipeline'
import { CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, Bot, PenLine } from 'lucide-vue-next'

const user = mockPipelineData.userProfile

// Construct dynamic summary
const summary = `
  Olá <strong>${user.name}</strong>. Com base na minha análise da <strong>${store.pipeline.formData.companyName}</strong>, 
  entendi que você ajuda <strong>${store.pipeline.formData.idealCustomer}</strong> 
  a resolver problemas relacionados a <strong>${store.pipeline.formData.productDescription}</strong>.
`

const handleConfirm = () => {
  store.setPipelineStep(6)
}
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="text-center mb-8">
      <div class="inline-flex items-center justify-center p-3 bg-gray-100 text-gray-900 rounded-full mb-4">
        <Bot class="w-6 h-6" />
      </div>
      <h2 class="text-2xl font-bold">Aqui está o que eu entendi</h2>
      <p class="text-gray-500">Analisei suas respostas e seu perfil.</p>
    </div>

    <div class="bg-gray-50 border border-gray-200 rounded-xl p-6 relative max-w-lg mx-auto w-full">
      <div class="absolute -top-3 -right-3">
        <button class="bg-white p-2 rounded-full shadow-sm border border-gray-100 text-gray-400 hover:text-black hover:border-gray-300 transition-all">
          <PenLine class="w-4 h-4" />
        </button>
      </div>
      
      <div 
        class="text-lg leading-relaxed text-gray-800"
        v-html="summary"
      ></div>
      
      <div class="mt-4 pt-4 border-t border-gray-200 flex gap-2">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          Fonte: LinkedIn
        </span>
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-900">
          Fonte: Formulário
        </span>
      </div>
    </div>

    <div class="mt-8 flex justify-between">
      <button 
        @click="store.setPipelineStep(4)"
        class="text-gray-500 hover:text-black px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 font-medium"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Voltar</span>
      </button>

      <button 
        @click="handleConfirm"
        class="bg-black text-white px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
      >
        <span>Confirmar e Continuar</span>
        <ArrowRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
