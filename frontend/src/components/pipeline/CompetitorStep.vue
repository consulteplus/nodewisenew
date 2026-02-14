<script setup>
import { ref } from 'vue'
import { store } from '@/store'
import { Link, CheckCircle2, Globe, Users, ArrowRight, Check, Play, Search, ArrowLeft } from 'lucide-vue-next'

const sources = ref({
  linkedin: {
    id: 'linkedin',
    title: 'LinkedIn dos Concorrentes',
    icon: Link,
    connected: false,
    connecting: false,
    progress: 0,
    status: '',
    inputValue: '',
    steps: [
      { p: 20, msg: 'Localizando perfis corporativos...' },
      { p: 40, msg: 'Analisando estratégia de conteúdo...' },
      { p: 60, msg: 'Identificando posts virais...' },
      { p: 80, msg: 'Mapeando lacunas de mercado...' },
      { p: 100, msg: 'Análise social concluída!' }
    ]
  },
  website: {
    id: 'website',
    title: 'Site dos Concorrentes',
    icon: Globe,
    connected: false,
    connecting: false,
    progress: 0,
    status: '',
    inputValue: '',
    steps: [
      { p: 20, msg: 'Rastreando infraestrutura do site...' },
      { p: 40, msg: 'Comparando proposição de valor...' },
      { p: 60, msg: 'Analisando palavras-chave SEO...' },
      { p: 80, msg: 'Identificando pricing e ofertas...' },
      { p: 100, msg: 'Análise web concluída!' }
    ]
  }
})

const startSimulation = (sourceId) => {
  const source = sources.value[sourceId]
  if (!source || !source.inputValue) return

  source.connecting = true
  source.progress = 0
  
  let stepIndex = 0
  
  const interval = setInterval(() => {
    if (stepIndex >= source.steps.length) {
      clearInterval(interval)
      setTimeout(() => {
        source.connecting = false
        source.connected = true
        
        if (sourceId === 'linkedin') store.pipeline.formData.competitorsUrl = source.inputValue
        if (sourceId === 'website') store.pipeline.formData.competitorWebsite = source.inputValue
        
      }, 500)
      return
    }

    const step = source.steps[stepIndex]
    source.progress = step.p
    source.status = step.msg
    stepIndex++
  }, 800)
}

const handleNext = () => {
  store.setPipelineStep(5)
}
</script>

<template>
  <div class="h-full flex flex-col pt-4 overflow-y-auto">
    <div class="text-center mb-6">
      <div class="inline-flex items-center justify-center p-3 bg-gray-100 text-gray-900 rounded-2xl mb-4">
        <Search class="w-8 h-8" />
      </div>
      <h2 class="text-2xl font-bold mb-2">Analisar Concorrência</h2>
      <p class="text-gray-500">Mapear seus rivais para encontrar oportunidades ocultas.</p>
    </div>

    <div class="max-w-none mx-auto w-full flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 pb-20 align-start">
      
      <!-- Competitor LinkedIn -->
      <div class="bg-white border boundary-gray-200 rounded-xl p-6 shadow-sm">
        <h3 class="font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Link class="w-4 h-4 text-blue-600" />
          LinkedIn dos Concorrentes
        </h3>

        <!-- Initial State -->
        <div v-if="!sources.linkedin.connecting && !sources.linkedin.connected" class="flex flex-col gap-3">
           <input 
              v-model="sources.linkedin.inputValue"
              type="text" 
              placeholder="ex: linkedin.com/company/concorrente" 
              class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all text-sm"
              @keyup.enter="startSimulation('linkedin')"
            />
          <button 
            @click="startSimulation('linkedin')"
             :disabled="!sources.linkedin.inputValue"
            class="w-full bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Users class="w-4 h-4" />
            Conectar Perfil
          </button>
        </div>

        <!-- Connecting State -->
         <div v-if="sources.linkedin.connecting" class="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <div class="flex justify-between text-xs font-medium text-gray-600 mb-2">
              <span>{{ sources.linkedin.status }}</span>
              <span>{{ sources.linkedin.progress }}%</span>
            </div>
             <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                class="h-full bg-black transition-all duration-300 ease-out"
                :style="{ width: `${sources.linkedin.progress}%` }"
              ></div>
            </div>
         </div>

         <!-- Connected State -->
         <div v-if="sources.linkedin.connected" class="bg-gray-100 border border-gray-200 rounded-lg p-3 flex items-center justify-between text-sm animate-fade-in">
            <div class="flex items-center gap-2 text-green-800 font-medium">
               <Users class="w-4 h-4" />
               {{ sources.linkedin.inputValue }}
            </div>
             <div class="flex items-center gap-1 text-xs text-green-600">
               <CheckCircle2 class="w-3 h-3" />
               Analisado
            </div>
         </div>
      </div>

      <!-- Competitor Website -->
      <div class="bg-white border boundary-gray-200 rounded-xl p-6 shadow-sm">
         <h3 class="font-medium text-gray-900 mb-4 flex items-center gap-2">
            <Globe class="w-4 h-4 text-blue-600" />
            Site dos Concorrentes
          </h3>

           <!-- Initial State -->
        <div v-if="!sources.website.connecting && !sources.website.connected" class="flex flex-col gap-3">
           <input 
              v-model="sources.website.inputValue"
              type="text" 
              placeholder="https://site-concorrente.com" 
              class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all text-sm"
              @keyup.enter="startSimulation('website')"
            />
          <button 
            @click="startSimulation('website')"
            :disabled="!sources.website.inputValue"
            class="w-full bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Globe class="w-4 h-4" />
            Conectar Site
          </button>
        </div>

        <!-- Connecting State -->
         <div v-if="sources.website.connecting" class="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <div class="flex justify-between text-xs font-medium text-gray-600 mb-2">
              <span>{{ sources.website.status }}</span>
              <span>{{ sources.website.progress }}%</span>
            </div>
             <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                class="h-full bg-black transition-all duration-300 ease-out"
                :style="{ width: `${sources.website.progress}%` }"
              ></div>
            </div>
         </div>

         <!-- Connected State -->
         <div v-if="sources.website.connected" class="bg-gray-100 border border-gray-200 rounded-lg p-3 flex items-center justify-between text-sm animate-fade-in">
            <div class="flex items-center gap-2 text-green-800 font-medium">
               <Globe class="w-4 h-4" />
               {{ sources.website.inputValue }}
            </div>
             <div class="flex items-center gap-1 text-xs text-green-600">
               <CheckCircle2 class="w-3 h-3" />
               Comparado
            </div>
         </div>
      </div>
      
      <!-- Footer -->
       <div class="col-span-1 md:col-span-2 flex justify-between mt-8">
        <button 
          @click="store.setPipelineStep(3)"
          class="text-gray-500 hover:text-black px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 font-medium"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Voltar</span>
        </button>

        <button 
          @click="handleNext"
          class="bg-black text-white px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
        >
          <span>Continuar</span>
          <ArrowRight class="w-4 h-4" />
        </button>
      </div>

    </div>
  </div>
</template>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}
</style>
