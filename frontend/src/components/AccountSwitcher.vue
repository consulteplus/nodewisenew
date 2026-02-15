<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { ChevronDown, Check, Plus } from 'lucide-vue-next'
import { store, currentAccount } from '@/store'

const isOpen = ref(false)
const dropdownRef = ref(null)

const toggleDropdown = () => isOpen.value = !isOpen.value

const selectAccount = (account) => {
  store.setAccount(account.id)
  isOpen.value = false
}

const closeDropdown = (e) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    isOpen.value = false
  }
}

const credits = computed(() => {
  return store.settings?.linkedinData?.plan?.inmails ?? null
})

onMounted(() => document.addEventListener('click', closeDropdown))
onUnmounted(() => document.removeEventListener('click', closeDropdown))
</script>

<template>
  <div class="relative mb-2" ref="dropdownRef">
    <button 
      @click="toggleDropdown"
      class="w-full flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors group border border-gray-200"
    >
      <div class="flex items-center gap-3">
        <div class="relative flex-shrink-0">
          <img 
            v-if="currentAccount.avatar"
            :src="currentAccount.avatar" 
            alt="Account" 
            class="w-10 h-10 rounded-lg object-cover ring-2 ring-gray-50" 
          />
          <div v-else class="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm ring-2 ring-gray-50">
            {{ currentAccount.name ? currentAccount.name.substring(0, 2).toUpperCase() : 'NW' }}
          </div>
          <div class="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
        </div>
        <div class="text-left">
          <div class="text-sm font-semibold text-gray-900 leading-tight">{{ currentAccount.name }}</div>
          <div class="text-[11px] text-gray-500 font-medium mt-0.5">
             {{ currentAccount.plan }} Plan <span class="mx-1 text-gray-300">•</span> <span v-if="credits !== null" class="text-blue-600 font-bold">{{ credits }} Credits</span>
          </div>
        </div>
      </div>
      <ChevronDown class="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
    </button>

    <Transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <div 
        v-if="isOpen" 
        class="absolute top-14 left-0 w-full bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 origin-top-left"
      >
        <div class="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50">
          Switch Account
        </div>
        
        <button
          v-for="acc in store.accounts"
          :key="acc.id"
          @click="selectAccount(acc)"
          class="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between"
          :class="{'bg-gray-50 font-medium': acc.id === currentAccount.id}"
        >
          <div class="flex items-center gap-2">
            <img v-if="acc.avatar" :src="acc.avatar" class="w-5 h-5 rounded-full object-cover" />
            <div v-else class="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-bold">
                {{ acc.name ? acc.name.substring(0, 1).toUpperCase() : 'N' }}
            </div>
            {{ acc.name }}
          </div>
          <Check v-if="acc.id === currentAccount.id" class="w-3 h-3 text-black" />
        </button>

        <div class="border-t border-gray-50 mt-1 pt-1">
          <button class="w-full text-left px-3 py-2 text-xs text-gray-500 hover:text-black hover:bg-gray-50 flex items-center gap-2">
            <Plus class="w-3 h-3" />
            Add Account
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>
