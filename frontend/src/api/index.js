import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:5000',
  timeout: 5000,
})

export function fetchGroups() {
  return api.get('/api/groups').then(r => r.data)
}

export function fetchStudents() {
  return api.get('/api/students').then(r => r.data)
}

export function fetchStudentById(id) {
  return api.get(`/api/students/${id}`).then(r => r.data)
}
