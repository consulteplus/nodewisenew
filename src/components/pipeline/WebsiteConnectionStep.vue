<script setup>
import { ref, computed } from 'vue'
import { store } from '@/store'
import { Globe, ArrowRight, CheckCircle2, ArrowLeft, AlertCircle } from 'lucide-vue-next'

const websiteSource = ref({
    id: 'website',
    title: 'Website',
    icon: Globe,
    connected: false,
    connecting: false,
    progress: 0,
    status: '',
    inputValue: '',
    steps: [
      { p: 20, msg: 'Resolvendo DNS...' },
      { p: 40, msg: 'Acessando sitemap.xml...' },
      { p: 60, msg: 'Indexando páginas principais...' },
      { p: 80, msg: 'Extraindo proposição de valor...' },
      { p: 100, msg: 'Site mapeado com sucesso!' }
    ]
})

const startSimulation = () => {
  const source = websiteSource.value
  
  if (!source.inputValue) return

  source.connecting = true
  source.progress = 0
  
  let stepIndex = 0
  
  const interval = setInterval(() => {
    if (stepIndex >= source.steps.length) {
      clearInterval(interval)
      setTimeout(() => {
        source.connecting = false
        source.connected = true
        store.pipeline.formData.websiteUrl = source.inputValue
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
    // Navigate to next step (CompetitorStep - formerly step 3, now step 4)
    store.setPipelineStep(4)
}

const handleBack = () => {
    // Go back to ConnectionStep (LinkedIn) - Step 2
    store.setPipelineStep(2)
}
</script>

<template>
  <div class="h-full flex flex-col pt-4 overflow-y-auto">
    <div class="text-center mb-6">
      <div class="inline-flex items-center justify-center p-3 bg-gray-100 text-gray-900 rounded-2xl mb-4">
        <Globe class="w-8 h-8" />
      </div>
      <h2 class="text-2xl font-bold mb-2">Conectar Website</h2>
      <p class="text-gray-500">Vamos analisar seu site para entender seu produto e proposição de valor.</p>
    </div>

    <div class="max-w-xl mx-auto w-full flex-1 flex flex-col align-start pb-20">
      
      <!-- Website Section -->
      <div class="bg-white border boundary-gray-200 rounded-xl p-6 shadow-sm w-full">
         <h3 class="font-medium text-gray-900 mb-4 flex items-center gap-2">
            <Globe class="w-4 h-4 text-gray-900" />
            Seu Site
          </h3>

           <!-- Initial State -->
        <div v-if="!websiteSource.connecting && !websiteSource.connected" class="flex flex-col gap-3">
           <input 
              v-model="websiteSource.inputValue"
              type="text" 
              placeholder="https://suaempresa.com.br" 
              class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all text-sm"
              @keyup.enter="startSimulation"
            />
          <button 
            @click="startSimulation"
            :disabled="!websiteSource.inputValue"
            class="w-full bg-black text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Globe class="w-4 h-4" />
            Conectar Site
          </button>
        </div>

        <!-- Connecting State -->
         <div v-if="websiteSource.connecting" class="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <div class="flex justify-between text-xs font-medium text-gray-600 mb-2">
              <span>{{ websiteSource.status }}</span>
              <span>{{ websiteSource.progress }}%</span>
            </div>
             <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                class="h-full bg-black transition-all duration-300 ease-out"
                :style="{ width: `${websiteSource.progress}%` }"
              ></div>
            </div>
         </div>

         <!-- Connected State -->
         <div v-if="websiteSource.connected" class="bg-gray-100 border border-gray-200 rounded-lg p-3 flex items-center justify-between text-sm animate-fade-in">
            <div class="flex items-center gap-2 text-gray-900 font-medium">
               <Globe class="w-4 h-4" />
               {{ websiteSource.inputValue }}
            </div>
             <div class="flex items-center gap-1 text-xs text-gray-900">
               <CheckCircle2 class="w-3 h-3" />
               Indexado
            </div>
         </div>
      </div>

      <!-- Footer -->
       <div class="w-full flex justify-between mt-8">
        <button 
          @click="handleBack"
          class="text-gray-500 hover:text-black px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 font-medium"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Voltar</span>
        </button>

        <button 
          @click="handleNext"
          :disabled="!websiteSource.connected"
          class="bg-black text-white px-6 py-2.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
