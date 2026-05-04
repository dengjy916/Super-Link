<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { useMainStore } from '@/store/mainStore'
import { storeToRefs } from 'pinia'

const router = useRouter()
const store = useMainStore()
const { careerStats, careerDetails } = storeToRefs(store)

const chartRef = ref(null)
let chartInstance = null

const careerColors = {
  '考研': '#818cf8',
  '保研': '#c084fc',
  '工作': '#22d3ee',
  '考公': '#fbbf24',
  '留学': '#f472b6',
  '未定': '#64748b',
}

function buildOption() {
  const stats = careerStats.value
  const data = Object.entries(stats).map(([name, value]) => ({
    name,
    value,
    itemStyle: {
      color: careerColors[name] || '#64748b',
      shadowBlur: 10,
      shadowColor: (careerColors[name] || '#64748b') + '30',
    },
  }))
  return {
    tooltip: {
      trigger: 'item',
      formatter: '<b>{b}</b>: {c} 人 ({d}%)',
      backgroundColor: 'rgba(15,23,42,0.95)',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0', fontSize: 14 },
    },
    series: [{
      type: 'pie',
      radius: ['35%', '60%'],
      center: ['45%', '50%'],
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 18, fontWeight: 'bold', color: '#e2e8f0' },
        scaleSize: 8,
      },
      data,
    }],
  }
}

function handleResize() {
  chartInstance?.resize()
}

function goStudent(id) {
  router.push(`/student/${id}`)
}

onMounted(() => {
  chartInstance = echarts.init(chartRef.value, 'dark')
  chartInstance.setOption(buildOption())
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<template>
  <div class="bg-[#111827]/90 backdrop-blur rounded-xl border border-pink-500/20 shadow-lg shadow-pink-500/5 p-4 flex flex-col h-full min-h-0">
    <h2 class="text-xl font-bold text-pink-400 tracking-wide mb-2 flex items-center gap-2">
      <span class="w-2 h-6 bg-pink-400 rounded-full shadow-[0_0_10px_rgba(244,114,182,0.6)]"></span>
      职场指南针
    </h2>
    <div class="flex-1 flex gap-3 min-h-0">
      <!-- 左侧环形图 55% -->
      <div class="flex-[11] min-w-0 min-h-0">
        <div ref="chartRef" class="w-full h-full min-h-0"></div>
      </div>
      <!-- 右侧去向名单 45% -->
      <div class="flex-[9] overflow-y-auto pr-1 custom-scroll space-y-2.5">
        <template v-if="careerDetails.length === 0">
          <p class="text-sm text-gray-500 text-center py-8">暂无去向数据</p>
        </template>
        <div
          v-for="group in careerDetails"
          :key="group.intention"
          class="rounded-lg border p-3"
          :style="{ borderColor: (careerColors[group.intention] || '#64748b') + '40' }"
        >
          <!-- 去向类别头 -->
          <div class="flex items-center gap-2 mb-2">
            <span
              class="w-2.5 h-2.5 rounded-full shrink-0"
              :style="{ backgroundColor: careerColors[group.intention] || '#64748b' }"
            ></span>
            <span class="text-sm font-bold text-gray-200">{{ group.intention }}</span>
            <span class="text-xs text-gray-500 ml-auto">{{ group.students.length }}人</span>
          </div>
          <!-- 学生胶囊标签 -->
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="s in group.students"
              :key="s.id"
              @click="goStudent(s.id)"
              class="px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer hover:scale-105 transition-all duration-200"
              :class="s.status_light === 'red'
                ? 'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30'
                : s.status_light === 'yellow'
                  ? 'bg-yellow-500/15 text-yellow-300 border border-yellow-500/30 hover:bg-yellow-500/25'
                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'"
            >
              {{ s.name }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
