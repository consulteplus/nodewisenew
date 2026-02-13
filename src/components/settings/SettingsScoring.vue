<script setup>
import { store } from '@/store'
import { ref } from 'vue'
import { Save, RefreshCw } from 'lucide-vue-next'

const scoring = ref({ ...store.settings.leadScoring })
const saved = ref(false)

const saveSettings = () => {
    store.settings.leadScoring = { ...scoring.value }
    saved.value = true
    setTimeout(() => { saved.value = false }, 2000)
}

const resetDefaults = () => {
    scoring.value = {
        like: 1,
        comment: 3,
        connection: 10,
        reply: 15,
        emailOpen: 1,
        emailClick: 5
    }
    saveSettings()
}
</script>

<template>
  <div class="max-w-4xl space-y-8 animate-fade-in">
    <div>
      <h2 class="text-xl font-bold mb-2">Lead Scoring</h2>
      <p class="text-gray-500">Defina quantos pontos cada interação vale. O score total ajuda a identificar os leads mais quentes.</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <!-- LinkedIn Actions -->
        <div class="space-y-6">
            <h3 class="text-sm font-bold uppercase tracking-wider text-gray-400">Interações LinkedIn</h3>
            
            <div class="bg-white p-6 rounded-xl border border-gray-100 space-y-6">
                <div>
                    <label class="block text-sm font-medium mb-2">Curtida em Post</label>
                    <div class="flex items-center gap-3">
                        <input type="number" v-model="scoring.like" class="w-24 p-2 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold outline-none focus:border-black" />
                        <span class="text-xs text-gray-400">Pontos por like</span>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2">Comentário</label>
                    <div class="flex items-center gap-3">
                        <input type="number" v-model="scoring.comment" class="w-24 p-2 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold outline-none focus:border-black" />
                        <span class="text-xs text-gray-400">Pontos por comentário</span>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2">Conexão Aceita</label>
                    <div class="flex items-center gap-3">
                        <input type="number" v-model="scoring.connection" class="w-24 p-2 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold outline-none focus:border-black" />
                        <span class="text-xs text-gray-400">Pontos por aceite</span>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2">Resposta (DM)</label>
                    <div class="flex items-center gap-3">
                        <input type="number" v-model="scoring.reply" class="w-24 p-2 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold outline-none focus:border-black" />
                        <span class="text-xs text-gray-400">Pontos por resposta</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Outreach Actions -->
        <div class="space-y-6">
            <h3 class="text-sm font-bold uppercase tracking-wider text-gray-400">E-mail & Outbound</h3>
            
            <div class="bg-white p-6 rounded-xl border border-gray-100 space-y-6">
                <div>
                    <label class="block text-sm font-medium mb-2">Abertura de E-mail</label>
                    <div class="flex items-center gap-3">
                        <input type="number" v-model="scoring.emailOpen" class="w-24 p-2 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold outline-none focus:border-black" />
                        <span class="text-xs text-gray-400">Pontos por abertura</span>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2">Clique no Link</label>
                    <div class="flex items-center gap-3">
                        <input type="number" v-model="scoring.emailClick" class="w-24 p-2 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold outline-none focus:border-black" />
                        <span class="text-xs text-gray-400">Pontos por clique</span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Actions -->
    <div class="flex items-center justify-between pt-6 border-t border-gray-100">
        <button @click="resetDefaults" class="flex items-center gap-2 text-sm text-gray-500 hover:text-black transition-colors">
            <RefreshCw class="w-4 h-4" />
            Restaurar Padrões
        </button>

        <button 
            @click="saveSettings"
            class="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
            <Save class="w-4 h-4" />
            <span v-if="saved">Salvo!</span>
            <span v-else>Salvar Alterações</span>
        </button>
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
