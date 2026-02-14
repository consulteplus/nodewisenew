<script setup>
import { ref, computed } from 'vue'
import { store } from '@/store'
import { Calendar, Image, FileText, BarChart2, MoreHorizontal, Heart, MessageCircle, Share2, Clock, Plus, List } from 'lucide-vue-next'
import PostEditor from './PostEditor.vue'
import ContentCalendar from './ContentCalendar.vue'

const data = computed(() => store.inbound)
const activeTab = ref('scheduled') // 'scheduled' | 'published'
const viewMode = ref('list') // 'list' | 'calendar'

const posts = computed(() => {
  if (activeTab.value === 'scheduled') {
      return data.value.posts.scheduled
  } else {
      // Prioritize Real LinkedIn Data if available
      if (store.settings?.linkedinData?.posts && store.settings.linkedinData.posts.length > 0) {
          return store.settings.linkedinData.posts.map(post => {
              // Exact field mapping from User provided JSON
              const likes = post.reaction_counter || post.stats?.likes || 0
              const comments = post.comment_counter || post.stats?.comments || 0
              const views = post.impressions_counter || post.stats?.views || 0
              
              return {
                id: post.id || post.social_id,
                content: post.text || (post.original_text || 'Sem texto'),
                date: new Date(post.created_at || Date.now()).toLocaleDateString(),
                likes: likes,
                comments: comments,
                views: views,
                format: post.attachments && post.attachments.length > 0 ? 'Mídia' : 'Texto',
                status: 'published'
              }
          })
      }
      return data.value.posts.published
  }
})

// Editor State
const isEditorOpen = ref(false)
const editingPost = ref(null)
const editorMode = ref('create') // 'create' | 'edit' | 'view'

const openEditor = (mode, post = null) => {
  editorMode.value = mode
  editingPost.value = post
  isEditorOpen.value = true
}

const closeEditor = () => {
  isEditorOpen.value = false
  editingPost.value = null
}

const savePost = (postData) => {
  // Mock Save Logic
  if (editorMode.value === 'create') {
    data.value.posts.scheduled.push({
      ...postData,
      id: Date.now(),
      status: 'scheduled'
    })
  } else if (editorMode.value === 'edit') {
    const index = data.value.posts.scheduled.findIndex(p => p.id === postData.id)
    if (index !== -1) data.value.posts.scheduled[index] = postData
  }
  closeEditor()
}

const deletePost = (postId) => {
  if (confirm('Tem certeza que deseja excluir este post?')) {
    const index = data.value.posts.scheduled.findIndex(p => p.id === postId)
    if (index !== -1) data.value.posts.scheduled.splice(index, 1)
  }
}
</script>

<template>
  <div class="h-full min-h-[600px] animate-fade-in relative">
    <!-- View: Post List -->
    <div v-if="!isEditorOpen" class="space-y-6 h-full flex flex-col">
      <!-- Header & Tabs -->
      <div class="flex justify-between items-center">
        <div class="flex items-center gap-4">
            <!-- Status Tabs -->
            <div class="flex bg-gray-100 p-1 rounded-lg">
            <button 
                @click="activeTab = 'scheduled'"
                class="px-4 py-1.5 text-sm font-medium rounded-md transition-all"
                :class="activeTab === 'scheduled' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-gray-700'"
            >
                Agendados
            </button>
            <button 
                @click="activeTab = 'published'"
                class="px-4 py-1.5 text-sm font-medium rounded-md transition-all"
                :class="activeTab === 'published' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-gray-700'"
            >
                Publicados
            </button>
            </div>

            <!-- View Toggle -->
            <div class="flex bg-gray-100 p-1 rounded-lg" v-if="activeTab === 'scheduled'">
                <button 
                    @click="viewMode = 'list'"
                    class="p-1.5 rounded-md transition-all text-gray-500 hover:text-black"
                    :class="viewMode === 'list' ? 'bg-white text-black shadow-sm' : ''"
                    title="Lista"
                >
                    <List class="w-4 h-4" />
                </button>
                <button 
                    @click="viewMode = 'calendar'"
                    class="p-1.5 rounded-md transition-all text-gray-500 hover:text-black"
                    :class="viewMode === 'calendar' ? 'bg-white text-black shadow-sm' : ''"
                    title="Calendário"
                >
                    <Calendar class="w-4 h-4" />
                </button>
            </div>
        </div>
        
        <button 
          @click="openEditor('create')"
          class="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm flex items-center gap-2"
        >
          <Plus class="w-4 h-4" />
          Criar Post
        </button>
      </div>

      <!-- Calendar View -->
      <ContentCalendar 
        v-if="viewMode === 'calendar' && activeTab === 'scheduled'"
        :posts="posts"
        @edit="(post) => openEditor('view', post)"
        class="flex-1 animate-fade-in"
      />

      <!-- Posts Grid (List View) -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-6 animate-fade-in">
        <div v-for="post in posts" :key="post.id" class="glass-panel p-0 overflow-hidden flex flex-col h-full group">
          <!-- Status Bar -->
          <div class="px-4 py-3 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
            <div class="flex gap-2">
              <span 
                class="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded"
                :class="activeTab === 'scheduled' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'"
              >
                {{ activeTab === 'scheduled' ? 'Agendado' : 'Postado' }}
              </span>
              <span v-if="activeTab === 'scheduled' && post.approvalStatus"
                class="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded"
                :class="{
                    'bg-emerald-50 text-emerald-600': post.approvalStatus === 'approved',
                    'bg-amber-50 text-amber-600': post.approvalStatus === 'pending',
                    'bg-red-50 text-red-600': post.approvalStatus === 'rejected'
                }"
              >
                {{ 
                    post.approvalStatus === 'approved' ? 'Aprovado' : 
                    post.approvalStatus === 'pending' ? 'Pendente' : 
                    'Rejeitado' 
                }}
              </span>
            </div>
            <span class="text-xs text-gray-400 font-medium flex items-center gap-1">
              <Clock v-if="activeTab === 'scheduled'" class="w-3 h-3" />
              {{ post.date }}
            </span>
          </div>

          <!-- Content Preview -->
          <div class="p-5 flex-1 cursor-pointer hover:bg-gray-50 transition-colors" @click="openEditor('view', post)">
            <p class="text-sm text-gray-800 leading-relaxed mb-4 line-clamp-4">{{ post.content }}</p>
            <div v-if="post.format" class="inline-flex items-center gap-1.5 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              <Image class="w-3 h-3" /> {{ post.format }}
            </div>
          </div>

          <!-- Footer Stats (Published Only) -->
          <div v-if="activeTab === 'published'" class="px-5 py-4 bg-gray-50/30 border-t border-gray-50 flex justify-between items-center text-xs text-gray-500">
             <div class="flex items-center gap-4">
               <span class="flex items-center gap-1 hover:text-red-500 transition-colors cursor-pointer">
                 <Heart class="w-3.5 h-3.5" /> {{ post.likes }}
               </span>
               <span class="flex items-center gap-1 hover:text-blue-500 transition-colors cursor-pointer">
                 <MessageCircle class="w-3.5 h-3.5" /> {{ post.comments }}
               </span>
               <span class="flex items-center gap-1 hover:text-gray-900 transition-colors cursor-pointer">
                 <BarChart2 class="w-3.5 h-3.5" /> {{ (post.views / 1000).toFixed(1) }}k
               </span>
             </div>
             <button class="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded">
               <MoreHorizontal class="w-4 h-4" />
             </button>
          </div>

          <!-- Footer Actions (Scheduled Only) -->
          <div v-else class="px-5 py-3 bg-gray-50/30 border-t border-gray-50 flex justify-end gap-2 text-xs">
             <button @click="openEditor('edit', post)" class="text-gray-500 hover:text-black px-3 py-1.5 hover:bg-white rounded-md transition-all">Editar</button>
             <button @click="deletePost(post.id)" class="text-red-500 hover:text-red-700 px-3 py-1.5 hover:bg-red-50 rounded-md transition-all">Excluir</button>
          </div>
        </div>
        
        <!-- 'New Post' Card Placeholder -->
        <div 
          @click="openEditor('create')"
          class="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center p-8 text-center hover:border-gray-400 hover:bg-gray-50/50 transition-all cursor-pointer group h-full min-h-[200px]"
        >
          <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3 group-hover:bg-white group-hover:shadow-sm transition-all">
            <Plus class="w-6 h-6 text-gray-400 group-hover:text-black transition-colors" />
          </div>
          <h3 class="font-medium text-gray-900 text-sm">Agendar para {{ activeTab === 'scheduled' ? 'Mais Tarde' : 'Amanhã' }}</h3>
          <p class="text-xs text-gray-500 mt-1">A IA pode rascunhar para você.</p>
        </div>
      </div>
    </div>

    <!-- View: Editor (Full Page Swap) -->
    <Transition name="slide-up">
      <PostEditor 
        v-if="isEditorOpen" 
        :post="editingPost" 
        :mode="editorMode"
        @close="closeEditor"
        @save="savePost"
        @edit="editorMode = 'edit'"
        class="z-10"
      />
    </Transition>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease-out;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(20px);
  opacity: 0;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
