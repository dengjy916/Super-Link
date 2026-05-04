<script setup>
import { useRouter } from 'vue-router'
import { useMainStore } from '@/store/mainStore'
import { storeToRefs } from 'pinia'

const router = useRouter()
const store = useMainStore()
const { graduatingStudents } = storeToRefs(store)

function isUrgent(thesisStatus) {
  return thesisStatus && (thesisStatus.includes('需指导') || thesisStatus.includes('延期高危'))
}

function goStudent(id) {
  router.push(`/student/${id}`)
}
</script>

<template>
  <div class="bg-[#111827]/90 backdrop-blur rounded-xl border border-purple-500/20 shadow-lg shadow-purple-500/5 p-4 flex flex-col h-full min-h-0">
    <h2 class="text-xl font-bold text-purple-400 tracking-wide mb-3 flex items-center gap-2">
      <span class="w-2 h-6 bg-purple-400 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.6)]"></span>
      毕设引路
    </h2>
    <div v-if="graduatingStudents.length === 0" class="text-base text-gray-500 text-center py-12">
      暂无毕设阶段学生
    </div>
    <div v-else class="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scroll">
      <div
        v-for="s in graduatingStudents"
        :key="s.student_id"
        @click="goStudent(s.student_id)"
        class="p-4 rounded-lg border cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-200"
        :class="isUrgent(s.thesis_status)
          ? 'border-red-500/50 bg-red-500/10 hover:bg-red-500/20'
          : 'border-gray-700/50 bg-gray-800/40 hover:bg-gray-700/50'"
      >
        <div class="flex items-center justify-between">
          <span class="font-bold text-lg text-gray-100">{{ s.student_name }}</span>
          <span class="px-3 py-1 rounded-full text-sm font-medium bg-gray-700 text-gray-300">
            {{ s.group_name }}
          </span>
        </div>
        <div class="flex items-center justify-between mt-2.5">
          <span class="text-base text-gray-400">里程碑：{{ s.graduation_milestone }}</span>
          <span
            v-if="isUrgent(s.thesis_status)"
            class="inline-flex items-center gap-1.5"
            title="需紧急关注"
          >
            <span class="inline-block w-3 h-3 rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.9)] animate-pulse"></span>
            <span class="text-sm text-red-400 font-bold">紧急</span>
          </span>
        </div>
        <div class="mt-2.5 text-base font-bold" :class="isUrgent(s.thesis_status) ? 'text-red-400' : 'text-gray-400'">
          {{ s.thesis_status || '状态未知' }}
        </div>
      </div>
    </div>
  </div>
</template>
