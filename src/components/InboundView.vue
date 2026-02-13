<script setup>
import { computed } from 'vue'
import { store } from '@/store'
import SkeletonLoader from './SkeletonLoader.vue'
import InboundOverview from './inbound/InboundOverview.vue'
import InboundPosts from './inbound/InboundPosts.vue'
import InboundAnalytics from './inbound/InboundAnalytics.vue'
import InboundEngagement from './inbound/InboundEngagement.vue'

const props = defineProps({
  activeSubTab: String
})

const currentComponent = computed(() => {
  switch (props.activeSubTab) {
    case 'overview': return InboundOverview
    case 'posts': return InboundPosts
    case 'analytics': return InboundAnalytics
    case 'engagement': return InboundEngagement
    default: return InboundOverview
  }
})
</script>

<template>
  <Transition name="fade" mode="out-in">
    <component :is="currentComponent" />
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(5px);
}
</style>
