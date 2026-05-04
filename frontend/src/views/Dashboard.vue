<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMainStore } from '@/store/mainStore'
import { storeToRefs } from 'pinia'
import ResearchBoard from '@/components/dashboard/ResearchBoard.vue'
import GraduationProgress from '@/components/dashboard/GraduationProgress.vue'
import GradesChart from '@/components/dashboard/GradesChart.vue'
import CompetitionBoard from '@/components/dashboard/CompetitionBoard.vue'
import CareerChart from '@/components/dashboard/CareerChart.vue'

const router = useRouter()
const store = useMainStore()
const { globalAlerts, loading, error } = storeToRefs(store)

onMounted(() => {
  store.fetchAllData()
})

function goStudent(id) {
  router.push(`/student/${id}`)
}
</script>

<template>
  <div class="h-screen flex flex-col bg-[#0a0e17] p-3 overflow-hidden">
    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center h-full">
      <p class="text-cyan-400 text-xl animate-pulse">⏳ 正在加载导学数据...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="flex items-center justify-center h-full">
      <p class="text-red-400 text-xl">⚠ 数据加载失败：{{ error }}</p>
    </div>

    <template v-else>
      <!-- 顶部高危拦截带 — 横向自动滚动（导师最关注，放大加粗） -->
      <div class="flex-shrink-0 mb-3 rounded-lg border-2 border-red-500/50 bg-red-500/10 backdrop-blur overflow-hidden relative shadow-[0_0_15px_rgba(239,68,68,0.15)]">
        <div class="flex items-center px-4 py-3 animate-marquee whitespace-nowrap">
          <template v-for="s in globalAlerts" :key="'a-'+s.student_id">
            <span
              @click="goStudent(s.student_id)"
              class="inline-flex items-center gap-2 px-4 py-1.5 mx-1.5 rounded-full text-base font-bold cursor-pointer hover:scale-105 hover:shadow-lg transition-all duration-200 shrink-0"
              :class="s.status_light === 'red'
                ? 'bg-red-500/25 text-red-200 border-2 border-red-500/50 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                : 'bg-yellow-500/20 text-yellow-200 border-2 border-yellow-500/50 shadow-[0_0_8px_rgba(234,179,8,0.2)]'"
            >
              <span class="text-lg"
                :class="s.status_light === 'red' ? 'text-red-400' : 'text-yellow-400'"
              >●</span>
              <span class="text-white">{{ s.student_name }}</span>
              <span class="text-gray-500 mx-0.5">|</span>
              <span class="text-gray-200 font-medium">{{ s.difficulty }}</span>
            </span>
          </template>
          <template v-for="s in globalAlerts" :key="'b-'+s.student_id">
            <span
              @click="goStudent(s.student_id)"
              class="inline-flex items-center gap-2 px-4 py-1.5 mx-1.5 rounded-full text-base font-bold cursor-pointer hover:scale-105 hover:shadow-lg transition-all duration-200 shrink-0"
              :class="s.status_light === 'red'
                ? 'bg-red-500/25 text-red-200 border-2 border-red-500/50 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                : 'bg-yellow-500/20 text-yellow-200 border-2 border-yellow-500/50 shadow-[0_0_8px_rgba(234,179,8,0.2)]'"
            >
              <span class="text-lg"
                :class="s.status_light === 'red' ? 'text-red-400' : 'text-yellow-400'"
              >●</span>
              <span class="text-white">{{ s.student_name }}</span>
              <span class="text-gray-500 mx-0.5">|</span>
              <span class="text-gray-200 font-medium">{{ s.difficulty }}</span>
            </span>
          </template>
        </div>
        <div class="absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-red-500/10 to-transparent pointer-events-none z-10"></div>
        <div class="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-red-500/10 to-transparent pointer-events-none z-10"></div>
      </div>

      <!-- Bento Box 网格 - 填满剩余高度 -->
      <div class="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-6 md:grid-rows-[1fr_1fr] gap-3">
        <ResearchBoard class="md:col-span-4 md:row-span-1" />
        <GraduationProgress class="md:col-span-2 md:row-span-1" />
        <GradesChart class="md:col-span-2 md:row-span-1" />
        <CompetitionBoard class="md:col-span-2 md:row-span-1" />
        <CareerChart class="md:col-span-2 md:row-span-1" />
      </div>
    </template>
  </div>
</template>
