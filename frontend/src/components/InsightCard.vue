<script setup>
import { AlertCircle, Lightbulb, X } from 'lucide-vue-next'

const props = defineProps({
  insight: Object
})

const getIcon = () => props.insight.type === 'alert' ? AlertCircle : Lightbulb
const getBg = () => props.insight.type === 'alert' ? 'bg-red-50' : 'bg-gray-50'
const getBorder = () => props.insight.type === 'alert' ? 'border-red-100' : 'border-gray-200'
const getIconColor = () => props.insight.type === 'alert' ? 'text-red-500' : 'text-gray-500'
</script>

<template>
  <div 
    class="p-4 rounded-xl border flex gap-4 relative group"
    :class="[getBg(), getBorder()]"
  >
    <div class="mt-1">
      <component :is="getIcon()" class="w-5 h-5" :class="getIconColor()" />
    </div>
    
    <div class="flex-1 pr-6">
      <h4 class="text-sm font-semibold text-gray-900 mb-1">{{ insight.title }}</h4>
      <p class="text-xs text-gray-500 leading-relaxed mb-3">{{ insight.text }}</p>
      
      <button class="text-xs font-semibold underline decoration-dotted hover:decoration-solid transition-all text-black">
        {{ insight.action }}
      </button>
    </div>

    <button class="absolute top-2 right-2 p-1 text-gray-300 hover:text-black opacity-0 group-hover:opacity-100 transition-all">
      <X class="w-3 h-3" />
    </button>
  </div>
</template>
