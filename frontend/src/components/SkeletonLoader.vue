<script setup>
defineProps({
  lines: { type: Number, default: 3 },
  height: { type: String, default: 'h-4' },
  width: { type: String, default: 'w-full' },
  circle: Boolean
})
</script>

<template>
  <div class="animate-pulse space-y-3">
    <div 
      v-if="circle" 
      :class="[height, height.replace('h-', 'w-'), 'bg-gray-100 rounded-full']"
    ></div>
    
    <div v-else>
      <div 
        v-for="n in lines" 
        :key="n" 
        class="bg-gray-100 rounded-md mb-2 last:mb-0 last:w-2/3"
        :class="[height]"
        :style="{ width: n === 1 ? width : null }"
      ></div>
    </div>
  </div>
</template>
