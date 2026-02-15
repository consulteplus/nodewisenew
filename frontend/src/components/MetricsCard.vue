<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    required: true
  },
  change: {
    type: String,
    default: null
  },
  icon: {
    type: [Object, Function],
    default: null
  },
  trend: {
    type: String,
    validator: (value) => ['up', 'down', 'neutral'].includes(value),
    default: 'neutral'
  }
})

const trendColor = computed(() => {
  if (props.trend === 'up') return 'text-black'
  if (props.trend === 'down') return 'text-gray-600'
  return 'text-gray-500'
})

const trendBg = computed(() => {
  if (props.trend === 'up') return 'bg-gray-100'
  if (props.trend === 'down') return 'bg-gray-50'
  return 'bg-gray-50'
})
</script>

<template>
  <div class="bg-white rounded-xl border border-black p-6 hover:shadow-lg transition-shadow">
    <div class="flex items-start justify-between">
      <div class="flex-1">
        <p class="text-sm font-medium text-gray-500 mb-1">{{ title }}</p>
        <p class="text-3xl font-bold text-gray-900">{{ value }}</p>
        <div v-if="change" class="flex items-center gap-1 mt-2">
          <span class="text-xs font-medium px-2 py-0.5 rounded-full" :class="[trendColor, trendBg]">
            {{ change }}
          </span>
          <span class="text-xs text-gray-500">vs. mês anterior</span>
        </div>
      </div>
      <div v-if="icon" class="w-12 h-12 rounded-lg bg-black flex items-center justify-center text-white">
        <component :is="icon" class="w-6 h-6" />
      </div>
    </div>
  </div>
</template>
