<script setup>
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  posts: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['edit'])

const currentDate = ref(new Date())

const monthNames = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const currentMonthName = computed(() => monthNames[currentDate.value.getMonth()])
const currentYear = computed(() => currentDate.value.getFullYear())

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  const daysInMonth = lastDay.getDate()
  const startingDayOfWeek = firstDay.getDay()
  
  const days = []
  
  // Empty slots for previous month
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push({ day: '', type: 'empty' })
  }
  
  // Real days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ 
      day: i, 
      type: 'day',
      date: new Date(year, month, i)
    })
  }
  
  return days
})

// Helper to map informal dates to real dates
const getPostDate = (postDateString) => {
    const today = new Date()
    const targetDate = new Date(today)
    
    if (!postDateString) return targetDate

    // 1. Try ISO Date (YYYY-MM-DD)
    if (/^\d{4}-\d{2}-\d{2}/.test(postDateString)) {
        return new Date(postDateString + 'T12:00:00')
    }

    // Normalize string
    const lower = postDateString.toLowerCase()
    
    // 2. Keyword Mapping
    if (lower.includes('amanhã')) {
        targetDate.setDate(today.getDate() + 1)
        return targetDate
    } else if (lower.includes('hoje')) {
        return targetDate
    } 
    
    // 3. Weekday Mapping (Next occurrence)
    const weekDaysMap = { 'dom': 0, 'seg': 1, 'ter': 2, 'qua': 3, 'qui': 4, 'sex': 5, 'sáb': 6 }
    for (const [dayName, dayIndex] of Object.entries(weekDaysMap)) {
        if (lower.includes(dayName)) {
            const currentDataDay = today.getDay()
            let distance = dayIndex - currentDataDay
            if (distance <= 0) distance += 7
            targetDate.setDate(today.getDate() + distance)
            return targetDate
        }
    }

    // 4. Numeric Day Mapping (e.g. "Dia 15" or just "15") - assumes current month
    const dayMatch = lower.match(/(\d{1,2})/)
    if (dayMatch) {
         const day = parseInt(dayMatch[1])
         if (day > 0 && day <= 31) {
             targetDate.setDate(day)
             // If day is in past, maybe next month? For now, stick to current month view
             return targetDate
         }
    }
    
    return targetDate
}

const getPostsForDay = (dayObj) => {
    if (dayObj.type === 'empty') return []
    
    return props.posts.filter(post => {
        const postRealDate = getPostDate(post.date)
        return (
            postRealDate.getDate() === dayObj.day &&
            postRealDate.getMonth() === currentDate.value.getMonth() &&
            postRealDate.getFullYear() === currentDate.value.getFullYear()
        )
    })
}

const prevMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1)
}

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1)
}
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden">
    <!-- Header -->
    <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
       <h3 class="font-bold text-lg">{{ currentMonthName }} {{ currentYear }}</h3>
       <div class="flex items-center gap-2">
         <button @click="prevMonth" class="p-1 hover:bg-white rounded-md transition-all text-gray-500 hover:text-black border border-transparent hover:border-gray-200">
           <ChevronLeft class="w-5 h-5" />
         </button>
         <button @click="nextMonth" class="p-1 hover:bg-white rounded-md transition-all text-gray-500 hover:text-black border border-transparent hover:border-gray-200">
           <ChevronRight class="w-5 h-5" />
         </button>
       </div>
    </div>

    <!-- Calendar Grid -->
    <div class="flex-1 overflow-auto">
        <div class="grid grid-cols-7 border-b border-gray-100 bg-gray-50/30">
            <div 
                v-for="day in weekDays" 
                :key="day"
                class="py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider"
            >
                {{ day }}
            </div>
        </div>
        <div class="grid grid-cols-7 auto-rows-fr h-full bg-gray-100 gap-px border-b border-gray-100">
            <div 
                v-for="(cell, index) in calendarDays" 
                :key="index"
                class="bg-white min-h-[120px] p-2 flex flex-col"
                :class="{'bg-gray-50/50': cell.type === 'empty'}"
            >
                <div v-if="cell.type === 'day'" class="text-right">
                    <span 
                        class="text-sm font-medium text-gray-500 w-7 h-7 flex items-center justify-center rounded-full ml-auto"
                        :class="{'bg-black text-white': cell.date.toDateString() === new Date().toDateString()}"
                    >
                        {{ cell.day }}
                    </span>
                </div>

                <!-- Posts Stack -->
                <div v-if="cell.type === 'day'" class="mt-2 space-y-1">
                    <div 
                        v-for="post in getPostsForDay(cell)"
                        :key="post.id"
                        @click="$emit('edit', post)"
                        class="group cursor-pointer bg-white border border-gray-200 hover:border-black rounded p-2 shadow-sm hover:shadow-md transition-all text-left"
                    >
                        <div class="flex items-start justify-between gap-2">
                             <p class="text-[10px] font-medium text-gray-900 line-clamp-2 leading-tight">
                                {{ post.content }}
                             </p>
                        </div>
                        <div class="mt-1.5 flex items-center justify-between">
                            <span 
                                class="w-1.5 h-1.5 rounded-full"
                                :class="post.approvalStatus === 'approved' ? 'bg-green-500' : post.approvalStatus === 'rejected' ? 'bg-red-500' : 'bg-orange-400'"
                            ></span>
                            <span class="text-[9px] text-gray-400 uppercase">{{ post.format ? post.format.split(' ')[0] : 'TXT' }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  </div>
</template>
