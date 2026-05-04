import { defineStore } from 'pinia'
import { fetchGroups, fetchStudents, fetchStudentById } from '@/api'
import { statusLightMap } from '@/utils/statusColors'

export const useMainStore = defineStore('main', {
  state: () => ({
    groups: [],
    students: [],
    currentStudent: null,
    loading: false,
    error: null,
  }),

  getters: {
    // 全局高危预警：过滤红灯/黄灯学生
    globalAlerts(state) {
      return state.students.filter(
        s => s.status_light === 'red' || s.status_light === 'yellow'
      )
    },

    // 科研引航 Treemap 层级数据
    researchTreemapData(state) {
      const researchStudents = state.students.filter(s => s.research_phase)
      const groupMap = {}
      researchStudents.forEach(s => {
        if (!groupMap[s.group_name]) {
          groupMap[s.group_name] = []
        }
        groupMap[s.group_name].push({
          name: s.student_name,
          value: 1,
          studentId: s.student_id,
          itemStyle: { color: statusLightMap[s.status_light] || '#9ca3af' },
        })
      })
      return Object.entries(groupMap).map(([name, children]) => ({
        name,
        children,
      }))
    },

    // 科研痛点：科研组整体+个人红黄灯痛点
    researchAlerts(state) {
      const researchGroups = state.groups.filter(g => g.group_type === '科研')
      return researchGroups.map(g => {
        const members = state.students.filter(s => s.group_name === g.group_name)
        const groupHasIssue = g.overall_difficulty !== '无'
        const memberAlerts = members.filter(
          s => s.difficulty !== '无' && (s.status_light === 'red' || s.status_light === 'yellow')
        )
        return {
          group_name: g.group_name,
          overall_difficulty: g.overall_difficulty,
          status_light: g.status_light,
          groupHasIssue,
          alerts: memberAlerts.map(s => ({
            student_id: s.student_id,
            student_name: s.student_name,
            difficulty: s.difficulty,
            status_light: s.status_light,
            ongoing_task: s.ongoing_task,
          })),
        }
      })
    },

    // 毕设进展：graduation_milestone 非空的学生
    graduatingStudents(state) {
      return state.students.filter(s => s.graduation_milestone !== null)
    },

    // 成绩分布：按 gpa_level 统计
    gpaStats(state) {
      return state.students.reduce((acc, s) => {
        if (s.gpa_level) {
          acc[s.gpa_level] = (acc[s.gpa_level] || 0) + 1
        }
        return acc
      }, {})
    },

    // 学业高危名单：gpa_level 为"学分预警"或"及格"的学生
    academicAlerts(state) {
      return state.students
        .filter(s => s.gpa_level === '学分预警' || s.gpa_level === '及格')
        .map(s => ({
          student_id: s.student_id,
          student_name: s.student_name,
          gpa_level: s.gpa_level,
          status_light: s.status_light,
        }))
    },

    // 赛事看板：竞赛组 + 嵌套成员
    competitionBoardData(state) {
      return state.groups
        .filter(g => g.group_type === '竞赛')
        .map(g => ({
          group_id: g.group_id,
          group_name: g.group_name,
          overall_task: g.overall_task,
          overall_difficulty: g.overall_difficulty,
          status_light: g.status_light,
          members: state.students
            .filter(s => s.group_name === g.group_name)
            .map(s => ({
              student_id: s.student_id,
              student_name: s.student_name,
              ongoing_task: s.ongoing_task,
              difficulty: s.difficulty,
              status_light: s.status_light,
            })),
        }))
    },

    // 毕业去向：按 career_intention 统计
    careerStats(state) {
      return state.students.reduce((acc, s) => {
        if (s.career_intention) {
          acc[s.career_intention] = (acc[s.career_intention] || 0) + 1
        }
        return acc
      }, {})
    },

    // 毕业去向明细：按 career_intention 分组学生名单
    careerDetails(state) {
      const map = {}
      state.students.forEach(s => {
        if (s.career_intention) {
          if (!map[s.career_intention]) map[s.career_intention] = []
          map[s.career_intention].push({
            id: s.student_id,
            name: s.student_name,
            status_light: s.status_light,
          })
        }
      })
      return Object.entries(map).map(([intention, students]) => ({
        intention,
        students,
      }))
    },
  },

  actions: {
    async fetchAllData() {
      this.loading = true
      this.error = null
      try {
        const [groups, students] = await Promise.all([
          fetchGroups(),
          fetchStudents(),
        ])
        this.groups = groups
        this.students = students
      } catch (e) {
        this.error = e.message
      } finally {
        this.loading = false
      }
    },

    async fetchStudentById(id) {
      this.currentStudent = null
      try {
        this.currentStudent = await fetchStudentById(id)
      } catch (e) {
        this.error = e.message
      }
    },
  },
})
