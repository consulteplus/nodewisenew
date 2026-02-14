<script setup>
import { computed } from 'vue'
import { store } from '@/store'
import { Edit3, Building, Target, MessageCircle, Calendar } from 'lucide-vue-next'

const formData = computed(() => store.pipeline.formData)

const handleEdit = () => {
  // Simple "Edit" mode could just be resetting setupCompleted to false to show Wizard, 
  // or navigating to specific steps. For this prototype, let's re-open the Wizard at step 1
  // but keeping the data (which store.resetPipeline does NOT clear if we don't call it, just set step).
  
  // Actually store.resetPipeline DOES clear data. 
  // Let's just manually set setupCompleted = false and currentStep = 1 to allow editing.
  store.pipeline.setupCompleted = false
  store.pipeline.currentStep = 1
  store.saveState()
}
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-8 animate-fade-in">
    
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold tracking-tight">Configuração da Estratégia IA</h2>
        <p class="text-gray-500">Sua configuração ativa para os Agentes de IA.</p>
      </div>
      <button 
        @click="handleEdit"
        class="bg-white border border-gray-200 text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-2"
      >
        <Edit3 class="w-4 h-4" />
        Editar Estratégia
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      <!-- Company Profile -->
      <div class="glass-panel p-6 space-y-4">
        <div class="flex items-center gap-3 mb-2">
            <div class="p-2 bg-blue-50 rounded-lg text-blue-600">
                <Building class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-lg">Perfil da Empresa</h3>
        </div>
        
        <div class="space-y-3">
            <div>
                <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Nome da Empresa</label>
                <div class="font-medium text-gray-900">{{ formData.companyName || 'Não definido' }}</div>
            </div>
            <div>
                <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Produto</label>
                <div class="text-sm text-gray-600 leading-relaxed">{{ formData.productDescription || 'Não definido' }}</div>
            </div>
            <div>
                <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Website</label>
                <div class="text-sm text-blue-600 truncate">{{ formData.websiteUrl || 'Não definido' }}</div>
            </div>
        </div>
      </div>

      <!-- Target Audience -->
      <div class="glass-panel p-6 space-y-4">
        <div class="flex items-center gap-3 mb-2">
            <div class="p-2 bg-purple-50 rounded-lg text-purple-600">
                <Target class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-lg">Público Alvo (ICP)</h3>
        </div>
        
        <div class="space-y-3">
            <div>
                <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Cargos Alvo</label>
                <div class="font-medium text-gray-900">{{ formData.segmentationRole || 'Não definido' }}</div>
            </div>
            <div>
                <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Indústrias/Tamanho</label>
                <div class="text-sm text-gray-600">{{ formData.segmentationCompanySize }}</div>
            </div>
            <div>
                <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Localização</label>
                <div class="text-sm text-gray-600">{{ formData.segmentationLocation }}</div>
            </div>
        </div>
      </div>

      <!-- Communication Style -->
      <div class="glass-panel p-6 space-y-4">
        <div class="flex items-center gap-3 mb-2">
            <div class="p-2 bg-green-50 rounded-lg text-green-600">
                <MessageCircle class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-lg">Estilo de Comunicação</h3>
        </div>
        
        <div class="space-y-3">
            <div>
                <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Tom de Voz</label>
                <div class="font-medium text-gray-900 flex items-center gap-2">
                    {{ formData.tone }}
                    <span class="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">Calibrado por IA</span>
                </div>
            </div>
            <div class="p-3 bg-gray-50 rounded italic text-sm text-gray-600 border border-gray-100">
                "Focamos em construir relacionamentos primeiro, evitando discursos de vendas agressivos..."
            </div>
        </div>
      </div>

      <!-- Cadence -->
      <div class="glass-panel p-6 space-y-4">
        <div class="flex items-center gap-3 mb-2">
            <div class="p-2 bg-orange-50 rounded-lg text-orange-600">
                <Calendar class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-lg">Frequência de Conteúdo</h3>
        </div>
        
        <div class="space-y-3">
            <div>
                <label class="text-xs font-bold text-gray-400 uppercase tracking-wider">Posts por Semana</label>
                <div class="text-3xl font-bold text-gray-900">{{ formData.frequency }}x</div>
            </div>
            <div class="w-full bg-gray-100 rounded-full h-2">
                <div class="bg-black h-2 rounded-full" :style="{ width: (formData.frequency / 7 * 100) + '%' }"></div>
            </div>
            <div class="text-xs text-gray-500">
                A IA gerará {{ formData.frequency * 4 }} posts por mês automaticamente.
            </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
