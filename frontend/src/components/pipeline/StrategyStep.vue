<script setup>
import { store } from '@/store'
import { ArrowRight, ArrowLeft, Briefcase, Lightbulb, HeartHandshake } from 'lucide-vue-next'

const tones = [
  { id: 'Formal', icon: Briefcase, desc: 'Profissional e direto' },
  { id: 'Inovador', icon: Lightbulb, desc: 'Criativo e instigante' },
  { id: 'Relacional', icon: HeartHandshake, desc: 'Caloroso e conversacional' }
]

const handleNext = () => {
  store.setPipelineStep(8)
}
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="text-center mb-8">
      <h2 class="text-2xl font-bold mb-2">Defina a personalidade da sua IA</h2>
      <p class="text-gray-500">Como seu assistente deve se comunicar com os leads?</p>
    </div>

    <div class="max-w-lg mx-auto w-full flex-1 space-y-8">
      <!-- Tone Selector -->
      <div class="grid grid-cols-3 gap-4">
        <button 
          v-for="tone in tones" 
          :key="tone.id"
          @click="store.pipeline.formData.tone = tone.id"
          :class="['p-4 rounded-xl border text-left transition-all', store.pipeline.formData.tone === tone.id ? 'border-black bg-gray-50 ring-1 ring-black' : 'border-gray-200 hover:border-gray-300']"
        >
          <component :is="tone.icon" class="w-6 h-6 mb-3" />
          <div class="font-medium text-sm mb-1">{{ tone.id }}</div>
          <div class="text-xs text-gray-500 leading-tight">{{ tone.desc }}</div>
        </button>
      </div>

      <!-- Frequency Slider -->
      <div>
        <div class="flex justify-between items-center mb-4">
          <label class="font-medium text-gray-700">Intensidade de Abordagem</label>
          <span class="bg-black text-white px-2 py-0.5 rounded text-xs font-bold">{{ store.pipeline.formData.frequency }} posts/semana</span>
        </div>
        <input 
          v-model.number="store.pipeline.formData.frequency"
          type="range" 
          min="1" 
          max="7" 
          class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
        />
        <div class="flex justify-between text-xs text-gray-400 mt-2">
          <span>Passivo (1)</span>
          <span>Agressivo (7)</span>
        </div>
      </div>

      <!-- AI Recommendation Box -->
      <div class="bg-gray-100 border border-gray-200 rounded-lg p-4 flex gap-3">
        <Lightbulb class="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div>
          <div class="text-sm font-medium text-yellow-800 mb-1">Recomendação da IA</div>
          <p class="text-xs text-yellow-700 leading-relaxed">
            Com base no seu público-alvo (Diretores), recomendo um tom <strong>Relacional</strong> e <strong>3 interações/semana</strong> para evitar fadiga e construir confiança gradualmente.
          </p>
        </div>
      </div>
    </div>

    <div class="mt-8 flex justify-between">
      <button 
        @click="store.setPipelineStep(6)"
        class="text-gray-500 hover:text-black px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 font-medium"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Voltar</span>
      </button>

      <button 
        @click="handleNext"
        class="bg-black text-white px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
      >
        <span>Configurar Automações</span>
        <ArrowRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
