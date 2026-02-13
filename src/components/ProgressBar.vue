<script setup>
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'

const props = defineProps({
  currentStep: {
    type: Number,
    required: true
  },
  totalSteps: {
    type: Number,
    required: true
  },
  steps: {
    type: Array,
    default: () => []
  }
})

const progress = computed(() => {
  return (props.currentStep / props.totalSteps) * 100
})
</script>

<template>
  <div class="w-full">
    <!-- Progress Bar -->
    <div class="relative h-2 bg-gray-100 rounded-full overflow-hidden">
      <div 
        class="absolute top-0 left-0 h-full bg-gradient-to-r from-gray-900 to-black transition-all duration-500 ease-out rounded-full"
        :style="{ width: `${progress}%` }"
      ></div>
    </div>

    <!-- Step Indicators -->
    <div v-if="steps.length > 0" class="flex justify-between mt-4">
      <div 
        v-for="(step, index) in steps" 
        :key="index"
        class="flex flex-col items-center gap-2 flex-1"
      >
        <!-- Circle Indicator -->
        <div 
          class="w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300"
          :class="[
            index + 1 < currentStep ? 'bg-black text-white' : '',
            index + 1 === currentStep ? 'bg-gray-900 text-white ring-4 ring-gray-200' : '',
            index + 1 > currentStep ? 'bg-gray-200 text-gray-400' : ''
          ]"
        >
          <Check v-if="index + 1 < currentStep" class="w-4 h-4" />
          <span v-else>{{ index + 1 }}</span>
        </div>
        
        <!-- Step Label -->
        <span 
          class="text-xs font-medium text-center transition-colors"
          :class="[
            index + 1 <= currentStep ? 'text-gray-900' : 'text-gray-400'
          ]"
        >
          {{ step }}
        </span>
      </div>
    </div>

    <!-- Simple Progress Text (fallback) -->
    <div v-else class="text-center mt-2 text-sm text-gray-500">
      Passo {{ currentStep }} de {{ totalSteps }}
    </div>
  </div>
</template>
