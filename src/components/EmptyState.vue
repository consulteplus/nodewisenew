<script setup>
import { Box } from 'lucide-vue-next'

defineProps({
  title: String,
  description: String
})
</script>

<template>
  <div class="flex flex-col items-center justify-center p-12 glass-panel border-dashed border-2 border-gray-100 bg-gray-50/20 text-center animate-fade-in">
    <div class="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 border border-gray-50">
      <Box class="w-8 h-8 text-gray-200" />
    </div>
    <h3 class="text-xl font-bold text-gray-900 mb-2">{{ title }}</h3>
    <p class="text-gray-500 max-w-sm text-sm">
      {{ description }}
    </p>
    <button class="mt-8 px-6 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-all shadow-sm">
      Começar Configuração
    </button>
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
