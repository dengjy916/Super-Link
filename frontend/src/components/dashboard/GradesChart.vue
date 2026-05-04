<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { useMainStore } from '@/store/mainStore'
import { storeToRefs } from 'pinia'

const router = useRouter()
const store = useMainStore()
const { gpaStats, academicAlerts } = storeToRefs(store)

const chartRef = ref(null)
let chartInstance = null

const levelOrder = ['学分预警', '及格', '良好', '优秀']
const levelColors = ['#ef4444', '#f59e0b', '#22d3ee', '#a855f7']

function buildOption() {
  const stats = gpaStats.value
  const data = levelOrder.map(l => stats[l] || 0)
  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15,23,42,0.95)',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0', fontSize: 14 },
    },
    grid: { left: 12, right: 16, top: 30, bottom: 40 },
    xAxis: {
      type: 'category',
      data: levelOrder,
      axisLabel: { color: '#94a3b8', fontSize: 15, fontWeight: 'bold' },
      axisLine: { lineStyle: { color: '#334155' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLabel: { color: '#64748b', fontSize: 12 },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [{
      type: 'bar',
      data: data.map((v, i) => ({
        value: v,
        itemStyle: {
          color: levelColors[i],
          borderRadius: [6, 6, 0, 0],
          shadowBlur: 8,
          shadowColor: levelColors[i] + '40',
        },
      })),
      barWidth: '50%',
      label: {
        show: true,
        position: 'top',
        color: '#cbd5e1',
        fontSize: 18,
        fontWeight: 'bold',
      },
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
  <div class="bg-[#111827]/90 backdrop-blur rounded-xl border border-emerald-500/20 shadow-lg shadow-emerald-500/5 p-4 flex flex-col h-full min-h-0">
    <h2 class="text-xl font-bold text-emerald-400 tracking-wide mb-2 flex items-center gap-2">
      <span class="w-2 h-6 bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.6)]"></span>
      成绩掌舵
    </h2>
    <div class="flex-1 flex gap-3 min-h-0">
      <!-- 左侧柱状图 70% -->
      <div class="flex-[7] min-w-0 min-h-0">
        <div ref="chartRef" class="w-full h-full min-h-0"></div>
      </div>
      <!-- 右侧高危名单 30% -->
      <div class="flex-[3] overflow-y-auto pr-1 custom-scroll space-y-1.5">
        <template v-if="academicAlerts.length === 0">
          <p class="text-sm text-emerald-400 text-center py-6">暂无学业高危学生</p>
        </template>
        <div
          v-for="s in academicAlerts"
          :key="s.student_id"
          @click="goStudent(s.student_id)"
          class="p-3 rounded-lg cursor-pointer hover:scale-[1.02] transition-all duration-200"
          :class="s.gpa_level === '学分预警'
            ? 'bg-red-500/15 border border-red-500/40 hover:bg-red-500/25'
            : 'bg-yellow-500/10 border border-yellow-500/40 hover:bg-yellow-500/20'"
        >
          <div class="flex items-center gap-2">
            <span
              class="w-2 h-2 rounded-full shrink-0"
              :class="s.gpa_level === '学分预警' ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]' : 'bg-yellow-500 shadow-[0_0_6px_rgba(234,179,8,0.6)]'"
            ></span>
            <span class="text-base font-bold text-gray-100 truncate">{{ s.student_name }}</span>
          </div>
          <span
            class="mt-1.5 ml-4 inline-block px-2 py-0.5 rounded text-xs font-bold"
            :class="s.gpa_level === '学分预警'
              ? 'bg-red-500/20 text-red-300'
              : 'bg-yellow-500/20 text-yellow-300'"
          >
            {{ s.gpa_level }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
