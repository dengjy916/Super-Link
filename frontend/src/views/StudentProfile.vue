<script setup>
import { onMounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMainStore } from '@/store/mainStore'
import { storeToRefs } from 'pinia'
import { statusLightMap, moodColors } from '@/utils/statusColors'

const route = useRoute()
const router = useRouter()
const store = useMainStore()
const { currentStudent } = storeToRefs(store)

function loadStudent(id) {
  if (id) store.fetchStudentById(id)
}

onMounted(() => loadStudent(route.params.id))
watch(() => route.params.id, (newId) => loadStudent(newId))

const sortedMessages = computed(() => {
  const msgs = currentStudent.value?.message || []
  return [...msgs].sort((a, b) => new Date(b.recode_date) - new Date(a.recode_date))
})

const showIntervention = computed(() => {
  const help = currentStudent.value?.need_teacher_help
  return help && help !== '无'
})

function sourceLabel(src) {
  return src === 'private' ? '导师私聊' : '组会沟通'
}

function moodClass(mood) {
  return moodColors[mood] || { bg: 'bg-gray-500', text: 'text-white' }
}

function goBack() {
  router.push('/')
}
</script>

<template>
  <div class="min-h-screen bg-[#0a0e17]">
    <div class="max-w-5xl mx-auto p-4 md:p-6">
      <!-- 返回 -->
      <button
        @click="goBack"
        class="mb-4 flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors text-lg font-medium"
      >
        <span class="text-xl">&larr;</span> 返回大屏
      </button>

      <!-- 加载中 -->
      <div v-if="store.loading && !currentStudent" class="text-center py-20">
        <p class="text-cyan-400 text-xl animate-pulse">正在加载学生数据...</p>
      </div>

      <!-- 未找到 -->
      <div v-else-if="!store.loading && !currentStudent" class="text-center py-20">
        <p class="text-red-400 text-5xl mb-3 font-bold">404</p>
        <p class="text-gray-400 text-lg">未找到该学生，请确认链接正确</p>
      </div>

      <template v-else-if="currentStudent">
        <!-- 1. 状态名片区 -->
        <div class="bg-[#111827]/90 backdrop-blur rounded-xl border border-gray-700/50 shadow-lg p-6 mb-4">
          <div class="flex items-center gap-3 mb-5">
            <h1 class="text-4xl font-bold text-gray-100">{{ currentStudent.student_name }}</h1>
            <span
              class="inline-block w-3.5 h-3.5 rounded-full shadow-lg"
              :style="{ backgroundColor: statusLightMap[currentStudent.status_light], boxShadow: '0 0 10px ' + statusLightMap[currentStudent.status_light] }"
            ></span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-lg">
            <div>
              <span class="text-gray-500 text-sm">学段</span>
              <p class="font-bold text-gray-200 mt-1">{{ currentStudent.student_type }}</p>
            </div>
            <div>
              <span class="text-gray-500 text-sm">所属群组</span>
              <p class="font-bold text-gray-200 mt-1">{{ currentStudent.group_name }}</p>
            </div>
            <div>
              <span class="text-gray-500 text-sm">当前任务</span>
              <p class="font-bold text-gray-200 mt-1 truncate max-w-[200px]" :title="currentStudent.ongoing_task">
                {{ currentStudent.ongoing_task }}
              </p>
            </div>
            <div>
              <span class="text-gray-500 text-sm">心理状态</span>
              <span
                class="mt-1 inline-block px-4 py-1 rounded-full text-base font-bold"
                :class="[moodClass(currentStudent.mood).bg, moodClass(currentStudent.mood).text]"
              >
                {{ currentStudent.mood }}
              </span>
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-lg mt-4 pt-4 border-t border-gray-700/50">
            <div v-if="currentStudent.research_phase">
              <span class="text-gray-500 text-sm">科研阶段</span>
              <p class="font-bold text-gray-200 mt-1">{{ currentStudent.research_phase }}</p>
            </div>
            <div v-if="currentStudent.graduation_milestone">
              <span class="text-gray-500 text-sm">毕设里程碑</span>
              <p class="font-bold text-gray-200 mt-1">{{ currentStudent.graduation_milestone }}</p>
            </div>
            <div v-if="currentStudent.gpa_level">
              <span class="text-gray-500 text-sm">成绩等级</span>
              <p class="font-bold text-gray-200 mt-1">{{ currentStudent.gpa_level }}</p>
            </div>
            <div v-if="currentStudent.career_intention">
              <span class="text-gray-500 text-sm">毕业意向</span>
              <p class="font-bold text-gray-200 mt-1">{{ currentStudent.career_intention }}</p>
            </div>
          </div>
        </div>

        <!-- 2. 动态轨迹区 -->
        <div class="bg-[#111827]/90 backdrop-blur rounded-xl border border-gray-700/50 shadow-lg p-6 mb-4">
          <h2 class="text-2xl font-bold text-cyan-400 mb-5 flex items-center gap-2">
            <span class="w-2 h-6 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.6)]"></span>
            沟通轨迹
          </h2>
          <div v-if="sortedMessages.length === 0" class="text-sm text-gray-500 text-center py-6">
            暂无沟通记录
          </div>
          <div v-else class="relative border-l-2 border-gray-700 ml-2">
            <div
              v-for="(msg, idx) in sortedMessages"
              :key="idx"
              class="mb-8 ml-8 relative"
            >
              <div class="absolute w-4 h-4 rounded-full -left-[25px] top-1 shadow-lg"
                :class="msg.message_source === 'private'
                  ? 'bg-cyan-500 shadow-cyan-500/50'
                  : 'bg-purple-500 shadow-purple-500/50'"
              ></div>
              <time class="text-base text-gray-400">{{ msg.recode_date }}</time>
              <span
                class="ml-3 inline-block px-3 py-1 rounded text-sm font-medium"
                :class="msg.message_source === 'private'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'"
              >
                {{ sourceLabel(msg.message_source) }}
              </span>
              <div class="mt-3 p-5 bg-gray-800/50 rounded-lg border border-gray-700/30">
                <p class="text-lg text-gray-200">
                  <span class="text-gray-500">任务：</span>{{ currentStudent.ongoing_task }}
                </p>
                <p class="text-lg mt-2" :class="currentStudent.difficulty === '无' ? 'text-gray-400' : 'text-red-400 font-bold'">
                  <span class="text-gray-500">困难：</span>{{ currentStudent.difficulty }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. 干预决策区 -->
        <div
          v-if="showIntervention"
          class="bg-red-500/10 backdrop-blur border-l-4 border-red-500 rounded-r-xl p-5 shadow-lg shadow-red-500/10"
        >
          <h2 class="text-2xl font-bold text-red-400 mb-3 flex items-center gap-2">
            <span class="w-2 h-6 bg-red-500 rounded-full shadow-[0_0_12px_rgba(239,68,68,0.7)]"></span>
            需导师干预
          </h2>
          <p class="text-red-200 text-lg leading-relaxed">{{ currentStudent.need_teacher_help }}</p>
        </div>

        <div
          v-if="!showIntervention && currentStudent"
          class="bg-emerald-500/10 backdrop-blur border-l-4 border-emerald-500 rounded-r-xl p-5"
        >
          <p class="text-emerald-300 text-lg">该生当前无需额外干预，状态平稳。</p>
        </div>
      </template>
    </div>
  </div>
</template>
