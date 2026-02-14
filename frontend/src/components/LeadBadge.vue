<script setup>
import { computed } from 'vue'
import { Flame, MessageCircle, CheckCircle, Star, TrendingUp } from 'lucide-vue-next'

const props = defineProps({
  type: {
    type: String,
    required: true,
    validator: (value) => ['hot', 'replied', 'connected', 'new', 'interested'].includes(value)
  },
  score: {
    type: Number,
    default: null
  }
})

const badgeConfig = computed(() => {
  const configs = {
    hot: {
      label: 'Hot Lead',
      icon: Flame,
      bgClass: 'bg-black',
      textClass: 'text-white',
      iconClass: 'text-white'
    },
    replied: {
      label: 'Respondeu',
      icon: MessageCircle,
      bgClass: 'bg-gray-900',
      textClass: 'text-white',
      iconClass: 'text-white'
    },
    connected: {
      label: 'Conectado',
      icon: CheckCircle,
      bgClass: 'bg-gray-700',
      textClass: 'text-white',
      iconClass: 'text-white'
    },
    new: {
      label: 'Novo',
      icon: Star,
      bgClass: 'bg-gray-200',
      textClass: 'text-gray-900',
      iconClass: 'text-gray-900'
    },
    interested: {
      label: 'Interessado',
      icon: TrendingUp,
      bgClass: 'bg-gray-400',
      textClass: 'text-white',
      iconClass: 'text-white'
    }
  }
  return configs[props.type]
})
</script>

<template>
  <div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium" :class="[badgeConfig.bgClass, badgeConfig.textClass]">
    <component :is="badgeConfig.icon" class="w-3 h-3" :class="badgeConfig.iconClass" />
    <span>{{ badgeConfig.label }}</span>
    <span v-if="score !== null" class="ml-0.5 font-bold">{{ score }}</span>
  </div>
</template>
