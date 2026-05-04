<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { useMainStore } from '@/store/mainStore'
import { storeToRefs } from 'pinia'

const router = useRouter()
const store = useMainStore()
const { researchTreemapData, researchAlerts } = storeToRefs(store)

const treemapRef = ref(null)
let chartInstance = null

function buildTreemapOption() {
  return {
    tooltip: {
      backgroundColor: 'rgba(15,23,42,0.95)',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0', fontSize: 14 },
      formatter: (params) => {
        if (params.data.studentId) {
          return `<b>${params.name}</b><br/><span style="color:#22d3ee;">点击查看学生详情</span>`
        }
        return `<b>${params.name}</b><br/>${params.value || ''} 人`
      },
    },
    series: [
      {
        type: 'treemap',
        width: '100%',
        height: '100%',
        roam: false,
        nodeClick: false,
        breadcrumb: {
          show: false,
          height: 26,
          itemStyle: {
            color: '#1e293b',
            borderColor: '#334155',
            textStyle: { color: '#94a3b8', fontSize: 13 },
          },
          emphasis: {
            itemStyle: { color: '#334155', textStyle: { color: '#22d3ee' } },
          },
        },
        label: {
          show: true,
          fontSize: 16,
          fontWeight: 'bold',
          formatter: '{b}',
          color: '#e2e8f0',
        },
        upperLabel: {
          show: true,
          height: 30,
          fontSize: 17,
          fontWeight: 'bold',
          color: '#cbd5e1',
        },
        itemStyle: { borderColor: '#0a0e17', borderWidth: 3 },
        levels: [
          {
            itemStyle: { borderColor: '#1e293b', borderWidth: 4, gapWidth: 3 },
          },
          {
            itemStyle: { borderColor: '#0a0e17', borderWidth: 2, gapWidth: 1 },
          },
        ],
        data: researchTreemapData.value,
      },
    ],
  }
}

function handleResize() {
  chartInstance?.resize()
}

onMounted(() => {
  chartInstance = echarts.init(treemapRef.value, 'dark')
  chartInstance.setOption(buildTreemapOption())
  chartInstance.on('click', (params) => {
    if (params.data?.studentId) {
      router.push(`/student/${params.data.studentId}`)
    }
  })
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<template>
  <div class="bg-[#111827]/90 backdrop-blur rounded-xl border border-cyan-500/20 shadow-lg shadow-cyan-500/5 p-4 flex flex-col h-full min-h-0">
    <h2 class="text-xl font-bold text-cyan-400 tracking-wide mb-3 flex items-center gap-2">
      <span class="w-2 h-6 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.6)]"></span>
      科研引航
    </h2>
    <div class="flex-1 flex gap-4 min-h-0">
      <!-- 左侧 Treemap -->
      <div class="flex-[3] min-w-0 min-h-0">
        <div ref="treemapRef" class="w-full h-full min-h-0"></div>
      </div>
      <!-- 右侧痛点滚动列表 -->
      <div class="flex-[2] overflow-y-auto space-y-2.5 pr-1 custom-scroll">
        <template v-for="group in researchAlerts" :key="group.group_name">
          <div v-if="group.groupHasIssue" class="p-3 rounded-lg border-l-4 backdrop-blur"
            :class="group.status_light === 'red'
              ? 'border-red-500 bg-red-500/10'
              : 'border-yellow-500 bg-yellow-500/10'">
            <p class="text-base font-bold text-gray-200">{{ group.group_name }} · 团队痛点</p>
            <p class="text-base text-gray-400 mt-0.5">{{ group.overall_difficulty }}</p>
          </div>
          <div
            v-for="a in group.alerts"
            :key="a.student_id"
            @click="router.push('/student/' + a.student_id)"
            class="p-3 rounded-lg border-l-4 cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-200"
            :class="a.status_light === 'red'
              ? 'border-red-500 bg-red-500/10 hover:bg-red-500/20'
              : 'border-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20'"
          >
            <p class="text-base font-bold text-gray-200">{{ a.student_name }} · {{ group.group_name }}</p>
            <p class="text-base text-gray-400 mt-0.5">{{ a.difficulty }}</p>
          </div>
        </template>
        <div v-if="!researchAlerts.flatMap(g => g.alerts).length" class="text-sm text-gray-500 text-center py-8">
          当前无科研预警
        </div>
      </div>
    </div>
  </div>
</template>
