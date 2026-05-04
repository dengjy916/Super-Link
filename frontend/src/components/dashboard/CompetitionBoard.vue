<script setup>
import { useRouter } from 'vue-router'
import { useMainStore } from '@/store/mainStore'
import { storeToRefs } from 'pinia'

const router = useRouter()
const store = useMainStore()
const { competitionBoardData } = storeToRefs(store)

function goStudent(id) {
  router.push(`/student/${id}`)
}
</script>

<template>
  <div class="bg-[#111827]/90 backdrop-blur rounded-xl border border-orange-500/20 shadow-lg shadow-orange-500/5 p-4 flex flex-col h-full min-h-0">
    <h2 class="text-xl font-bold text-orange-400 tracking-wide mb-3 flex items-center gap-2">
      <span class="w-2 h-6 bg-orange-400 rounded-full shadow-[0_0_10px_rgba(251,146,60,0.6)]"></span>
      赛事破浪
    </h2>
    <div v-if="competitionBoardData.length === 0" class="text-base text-gray-500 text-center py-8">
      暂无竞赛团队数据
    </div>
    <div v-else class="flex-1 overflow-y-auto space-y-3 pr-1 custom-scroll">
      <div
        v-for="group in competitionBoardData"
        :key="group.group_id"
        class="border border-gray-700/50 rounded-lg p-4 bg-gray-800/30"
      >
        <h3 class="text-lg font-bold text-gray-100 text-center">{{ group.group_name }}</h3>
        <p class="text-base text-gray-400 text-center mt-1.5">{{ group.overall_task }}</p>
        <p
          v-if="group.overall_difficulty !== '无'"
          class="text-base text-red-400 font-bold text-center mt-1.5 bg-red-500/10 py-1 rounded"
        >
          ⚡ 痛点：{{ group.overall_difficulty }}
        </p>
        <div class="mt-3 space-y-1.5">
          <div
            v-for="m in group.members"
            :key="m.student_id"
            @click="goStudent(m.student_id)"
            class="flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer hover:shadow-lg hover:scale-[1.01] transition-all duration-200"
            :class="m.status_light === 'red'
              ? 'bg-red-500/15 hover:bg-red-500/25'
              : m.status_light === 'yellow'
                ? 'bg-yellow-500/10 hover:bg-yellow-500/20'
                : 'bg-emerald-500/10 hover:bg-emerald-500/20'"
          >
            <span class="text-base font-bold"
              :class="m.status_light === 'red' ? 'text-red-300' : m.status_light === 'yellow' ? 'text-yellow-300' : 'text-emerald-300'"
            >
              {{ m.student_name }}
            </span>
            <span class="text-base text-gray-400 truncate max-w-[180px]">{{ m.ongoing_task }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
