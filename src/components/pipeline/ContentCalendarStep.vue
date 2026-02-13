<script setup>
import { ref, computed } from 'vue'
import { store } from '@/store'
import { mockPipelineData } from '@/data/mock_pipeline'
import { Check, RotateCw, Edit3, Loader2, ArrowLeft, Calendar, ChevronRight, Wand2 } from 'lucide-vue-next'

const viewMode = ref('calendar') // 'calendar' | 'posts'
const posts = ref(mockPipelineData.postTemplates)
const regeneratingId = ref(null)

// Generate 30 days of topics based on frequency
const topics = computed(() => {
  const days = []
  const themes = [
    'Tendências de Mercado: O que esperar?',
    'Bastidores: Nossa cultura',
    'Case de Sucesso: Cliente X',
    '3 Dicas Práticas para Liderança',
    'Mito vs Verdade sobre IA',
    'Pergunta que ninguém faz',
    'Ferramentas essenciais do dia',
    'O maior erro no setor',
    'Como começar hoje mesmo',
    'Opinião polêmica sobre vendas',
    'Tutorial rápido de produtividade',
    'Lição aprendida na prática',
    'Checklist para reuniões',
    'Comparativo: Antes vs Depois',
    'História de superação',
    'O futuro do mercado em 5 anos',
    'Como economizar tempo',
    'Segredo de alta performance',
    'Desafio da semana',
    'Livro que recomendo',
    'Frase que mudou minha visão',
    'Por que escolhi esse método',
    'O poder do não',
    'Como lidar com crises',
    'A verdade sobre crescimento',
    'Resultado inesperado',
    'Conselho para meu eu do passado',
    'Curadoria: Links úteis',
    'Reflexão da semana',
    'Planejamento estratégico'
  ]
  const frequency = store.pipeline.formData.frequency || 3
  
  // Calculate active days in a week based on frequency
  // Simple distribution logic
  const activeDays = []
  const step = 7 / frequency
  for (let i = 0; i < frequency; i++) {
    activeDays.push(Math.round(1 + i * step))
  }

  for (let i = 1; i <= 30; i++) {
    // Check if the current day index (1-7 cycle) is in activeDays
    // (i-1) % 7 + 1 gives 1..7
    const dayOfWeek = (i - 1) % 7 + 1
    const isActive = activeDays.includes(dayOfWeek)

    if (isActive) {
      days.push({
        dayOffset: i, // Use 'i' (1-30) as offset
        day: i, // Keep for legacy display if needed
        hasContent: true,
        // Use modulus to cycle through themes if we had fewer than 30, but with 30 it's 1:1 for a month
        title: themes[(i - 1) % themes.length]
      })
    } else {
      days.push({
        day: i,
        hasContent: false,
        title: null
      })
    }
  }
  return days
})

const handleRegenerate = (id) => {
  regeneratingId.value = id
  setTimeout(() => {
    const post = posts.value.find(p => p.id === id)
    if (post) {
      post.image = `https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=800&ts=${Date.now()}`
    }
    regeneratingId.value = null
  }, 1500)
}

const handleGeneratePosts = () => {
  viewMode.value = 'posts'
}

const handleBack = () => {
  if (viewMode.value === 'posts') {
    viewMode.value = 'calendar'
  } else {
    store.setPipelineStep(8)
  }
}

const handleFinish = () => {
  store.completeSetup(topics.value)
  store.setModule('outbound')
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="text-center mb-6">
      <h2 class="text-2xl font-bold mb-2">
        {{ viewMode === 'calendar' ? 'Planejamento Mensal' : 'Conteúdo da Semana' }}
      </h2>
      <p class="text-gray-500">
        {{ viewMode === 'calendar' ? 'Aqui estão 30 dias de ideias baseadas na sua estratégia.' : 'Usei seu tom "Relacional" para rascunhar estes posts.' }}
      </p>
    </div>

    <!-- Calendar View -->
    <div v-if="viewMode === 'calendar'" class="flex-1 overflow-y-auto pr-2 mb-6">
      <div class="grid grid-cols-7 gap-2">
        <div 
          v-for="day in topics" 
          :key="day.day"
          :class="[
            'border rounded-lg p-3 transition-all h-24 flex flex-col',
            day.hasContent 
              ? 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm cursor-pointer group' 
              : 'bg-gray-50 border-gray-100 opacity-50'
          ]"
        >
          <div class="flex justify-between items-start mb-1">
            <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Dia {{ day.day }}</span>
            <div v-if="day.hasContent" class="w-1.5 h-1.5 rounded-full bg-black opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <div v-if="day.hasContent" class="text-xs font-medium text-gray-800 line-clamp-3 leading-relaxed">
            {{ day.title }}
          </div>
          <div v-else class="flex-1 flex items-center justify-center">
             <div class="w-8 h-1 bg-gray-200 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Posts View -->
    <div v-else class="grid grid-cols-3 gap-6 mb-8 overflow-y-auto max-h-[400px] px-2 flex-1">
      <div 
        v-for="post in posts" 
        :key="post.id"
        class="bg-white border boundary-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
      >
        <div class="relative h-32 bg-gray-100 group">
          <img :src="post.image" class="w-full h-full object-cover transition-opacity duration-300" :class="regeneratingId === post.id ? 'opacity-50' : ''" />
          
          <div v-if="regeneratingId === post.id" class="absolute inset-0 flex items-center justify-center">
            <Loader2 class="w-6 h-6 text-black animate-spin" />
          </div>

          <button 
            @click="handleRegenerate(post.id)"
            :disabled="regeneratingId === post.id"
            class="absolute top-2 right-2 bg-black/70 text-white p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black"
          >
            <RotateCw class="w-3 h-3" />
          </button>
        </div>

        <div class="p-4 flex-1 flex flex-col">
          <div class="flex justify-between items-start mb-2">
            <h3 class="font-bold text-sm line-clamp-1">{{ post.title }}</h3>
            <button class="text-gray-400 hover:text-black">
              <Edit3 class="w-3 h-3" />
            </button>
          </div>
          <p class="text-xs text-gray-500 line-clamp-3 mb-4 flex-1">
            {{ post.text }}
          </p>
          <button class="w-full mt-auto text-xs font-semibold py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-900 rounded-lg transition-colors flex items-center justify-center gap-1">
            <Check class="w-3 h-3" />
            Aprovar
          </button>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="mt-auto flex justify-between pt-4 border-t border-gray-100">
      <button 
        @click="handleBack"
        class="text-gray-500 hover:text-black px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 font-medium"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Voltar</span>
      </button>

      <button 
        v-if="viewMode === 'calendar'"
        @click="handleGeneratePosts"
        class="bg-black text-white px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
      >
        <Wand2 class="w-4 h-4" />
        <span>Gerar Posts da Semana</span>
      </button>

      <button 
        v-else
        @click="handleFinish"
        class="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200 hover:shadow-gray-300 font-medium"
      >
        Iniciar Agente IA 🚀
      </button>
    </div>
  </div>
</template>
