<script setup>
import { onMounted } from 'vue'
import { store } from './store'
import { supabase } from './services/supabase'

onMounted(async () => {
    // Check for active session
    const { data: { session } } = await supabase.auth.getSession()
    await store.setSession(session)

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
             await store.setSession(session)
        } else if (event === 'SIGNED_OUT') {
            await store.setSession(null)
        }
    })

    store.init();
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
    <router-view></router-view>
  </div>
</template>
