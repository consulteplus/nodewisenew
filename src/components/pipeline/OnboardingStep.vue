<script setup>
import { ref } from 'vue'
import { store } from '@/store'
import { ArrowRight, Loader2 } from 'lucide-vue-next'

const isAnalyzing = ref(false)

const handleNext = () => {
  if (!store.pipeline.formData.companyName || !store.pipeline.formData.productDescription) return

  isAnalyzing.value = true
  
  setTimeout(() => {
    isAnalyzing.value = false
    store.setPipelineStep(2)
  }, 1500)
}
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="text-center mb-10">
      <h2 class="text-2xl font-bold mb-2">Vamos ensinar a IA sobre o seu negócio</h2>
      <p class="text-gray-500">Preciso entender sua proposta de valor para escrever mensagens eficazes.</p>
    </div>

    <div class="space-y-6 max-w-md mx-auto w-full flex-1">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Qual o nome da sua empresa?</label>
        <input 
          v-model="store.pipeline.formData.companyName"
          type="text" 
          placeholder="ex: TechSolution" 
          class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">O que você vende?</label>
        <textarea 
          v-model="store.pipeline.formData.productDescription"
          rows="3"
          placeholder="ex: Software ERP para indústria..." 
          class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all resize-none"
        ></textarea>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Quem é seu cliente ideal?</label>
        <input 
          v-model="store.pipeline.formData.idealCustomer"
          type="text" 
          placeholder="ex: Diretores de RH no Brasil" 
          class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
        />
      </div>
    </div>

    <div class="mt-8 flex justify-end">
      <button 
        @click="handleNext"
        :disabled="isAnalyzing || !store.pipeline.formData.companyName"
        class="bg-black text-white px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Loader2 v-if="isAnalyzing" class="w-4 h-4 animate-spin" />
        <span v-else>Analisar e Continuar</span>
        <ArrowRight v-if="!isAnalyzing" class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
