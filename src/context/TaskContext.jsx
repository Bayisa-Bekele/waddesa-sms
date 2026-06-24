// src/context/TaskContext.jsx
import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react'
import { SEED_TASKS, TASK_STATUS } from '../data/tasks'
import { useAuth } from './AuthContext'
import { readStoredValue, writeStoredValue } from '../utils/storage'
import { apiGet, apiPatch } from '../utils/api'

const TaskContext = createContext(null)
const TASKS_KEY = 'sms_tasks'

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(() => readStoredValue(TASKS_KEY, SEED_TASKS))
  const [apiOnline, setApiOnline] = useState(false)

  useEffect(() => {
    writeStoredValue(TASKS_KEY, tasks)
  }, [tasks])

  useEffect(() => {
    let mounted = true
    apiGet('/tasks')
      .then(({ tasks: apiTasks }) => {
        if (!mounted) return
        setTasks(apiTasks)
        setApiOnline(true)
      })
      .catch(() => {
        if (mounted) setApiOnline(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const setStatus = useCallback((taskId, status) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status, updatedAt: new Date().toISOString().slice(0, 10) }
        : t
      )
    )
    if (apiOnline) {
      apiPatch(`/tasks/${taskId}/status`, { status })
        .then(({ tasks: apiTasks }) => setTasks(apiTasks))
        .catch(() => setApiOnline(false))
    }
  }, [apiOnline])

  const cycleStatus = useCallback((taskId) => {
    const currentTask = tasks.find((task) => task.id === taskId)
    const order = [TASK_STATUS.PENDING, TASK_STATUS.IN_PROGRESS, TASK_STATUS.DONE]
    const nextStatus = currentTask
      ? order[(order.indexOf(currentTask.status) + 1) % order.length]
      : TASK_STATUS.PENDING

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t
        return { ...t, status: nextStatus, updatedAt: new Date().toISOString().slice(0, 10) }
      })
    )
    if (apiOnline) {
      apiPatch(`/tasks/${taskId}/status`, { status: nextStatus })
        .then(({ tasks: apiTasks }) => setTasks(apiTasks))
        .catch(() => setApiOnline(false))
    }
  }, [apiOnline, tasks])

  const toggleAssignee = useCallback((taskId, userId) => {
    const currentTask = tasks.find((task) => task.id === taskId)
    const currentAssigneeIds = currentTask?.assignedUserIds || []
    const nextAssigneeIds = currentAssigneeIds.includes(userId)
      ? currentAssigneeIds.filter((id) => id !== userId)
      : [...currentAssigneeIds, userId]

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t
        return { ...t, assignedUserIds: nextAssigneeIds, updatedAt: new Date().toISOString().slice(0, 10) }
      })
    )
    if (apiOnline) {
      apiPatch(`/tasks/${taskId}/assignees`, { assignedUserIds: nextAssigneeIds })
        .then(({ tasks: apiTasks }) => setTasks(apiTasks))
        .catch(() => setApiOnline(false))
    }
  }, [apiOnline, tasks])

  const setAssignees = useCallback((taskId, userIds) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, assignedUserIds: userIds, updatedAt: new Date().toISOString().slice(0, 10) }
          : t
      )
    )
    if (apiOnline) {
      apiPatch(`/tasks/${taskId}/assignees`, { assignedUserIds: userIds })
        .then(({ tasks: apiTasks }) => setTasks(apiTasks))
        .catch(() => setApiOnline(false))
    }
  }, [apiOnline])

  const tasksByRole = useCallback(
    (roleId) => tasks.filter((t) => t.roleId === roleId),
    [tasks]
  )

  const progressByRole = useCallback(
    (roleId) => {
      const roleTasks = tasks.filter((t) => t.roleId === roleId)
      if (roleTasks.length === 0) return 0
      const done = roleTasks.filter((t) => t.status === TASK_STATUS.DONE).length
      return Math.round((done / roleTasks.length) * 100)
    },
    [tasks]
  )

  const overallProgress = useMemo(() => {
    if (tasks.length === 0) return 0
    const done = tasks.filter((t) => t.status === TASK_STATUS.DONE).length
    return Math.round((done / tasks.length) * 100)
  }, [tasks])

  const value = {
    tasks,
    setStatus,
    cycleStatus,
    toggleAssignee,
    setAssignees,
    tasksByRole,
    progressByRole,
    overallProgress,
  }

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}

export function useTasks() {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error('useTasks must be used within a TaskProvider')
  return ctx
}

// Convenience hook: tasks scoped to the signed-in user's own role.
export function useMyTasks() {
  const { currentRole } = useAuth()
  const { tasksByRole, progressByRole } = useTasks()
  if (!currentRole) return { tasks: [], progress: 0 }
  return {
    tasks: tasksByRole(currentRole.id),
    progress: progressByRole(currentRole.id),
  }
}
