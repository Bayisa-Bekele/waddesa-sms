// src/data/tasks.js
import { ROLES } from './roles'

export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  DONE: 'done',
}

// Build seed tasks from all roles
function buildSeedTasks() {
  const tasks = []
  let counter = 0
  const statusCycle = ['done', 'in-progress', 'pending', 'pending']
  
  ROLES.forEach((role) => {
    role.responsibilities.forEach((text) => {
      counter += 1
      tasks.push({
        id: `t-${role.id}-${counter}`,
        roleId: role.id,
        text: text,
        status: statusCycle[counter % statusCycle.length],
        assignedUserIds: [],
        updatedAt: new Date().toISOString().slice(0, 10),
      })
    })
  })
  
  return tasks
}

export const SEED_TASKS = buildSeedTasks()