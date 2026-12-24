const storageKey = 'todo-list.tasks'

const form = document.querySelector('#task-form')
const input = document.querySelector('#task-input')
const list = document.querySelector('#task-list')
const statusEl = document.querySelector('#status')
const emptyState = document.querySelector('#empty-state')
const taskCount = document.querySelector('#task-count')
const clearBtn = document.querySelector('#clear-completed')

function setStatus(message, isError = false) {
  statusEl.textContent = message
  statusEl.classList.toggle('error', isError)
}

function render(tasks) {
  list.innerHTML = ''
  for (const task of tasks) {
    const li = document.createElement('li')
    li.className = 'task-item' + (task.completed ? ' completed' : '')
    li.dataset.id = task.id

    const checkbox = document.createElement('button')
    checkbox.className = 'task-check'
    checkbox.setAttribute('aria-label', task.completed ? 'Mark as not done' : 'Mark as done')
    checkbox.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'

    const title = document.createElement('span')
    title.className = 'task-title'
    title.textContent = task.title

    const del = document.createElement('button')
    del.className = 'task-delete'
    del.setAttribute('aria-label', 'Delete task')
    del.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'

    const edit = document.createElement('button')
edit.setAttribute('aria-label', 'Edit task')
edit.textContent = '✏️'
edit.style.cssText = 'background:none;border:none;cursor:pointer;font-size:14px;padding:4px;'
edit.addEventListener('click', () => {
  const newTitle = prompt('Edit task:', task.title)
  if (newTitle !== null && newTitle.trim() !== '') {
    task.title = newTitle.trim()
    localStorage.setItem(storageKey, JSON.stringify(tasks))
    render(tasks)
  }
})

li.append(checkbox, title, edit, del)

  emptyState.hidden = tasks.length > 0
  const done = tasks.filter((t) => t.completed).length
  taskCount.textContent = tasks.length
    ? `${tasks.length - done} left, ${done} done`
    : ''
  clearBtn.hidden = done === 0
}

function readTasks() {
  const tasks = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  if (!Array.isArray(tasks) || !tasks.every((task) =>
    task && typeof task.id === 'string' && typeof task.title === 'string' &&
    typeof task.completed === 'boolean'
  )) {
    throw new Error('Invalid saved tasks')
  }
  return tasks
}

function loadTasks() {
  try {
    render(readTasks())
    setStatus('')
  } catch {
    setStatus('Could not load tasks from browser storage.', true)
  }
}

function updateTasks(update) {
  let tasks
  try {
    tasks = update(readTasks())
    localStorage.setItem(storageKey, JSON.stringify(tasks))
  } catch {
    setStatus('Could not save tasks in this browser.', true)
    return false
  }
  render(tasks)
  setStatus('')
  return true
}

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const title = input.value.trim()
  if (!title) return
  const saved = updateTasks((tasks) => [
    { id: crypto.randomUUID(), title, completed: false },
    ...tasks,
  ])
  if (saved) {
    input.value = ''
    input.focus()
  }
})

list.addEventListener('click', (e) => {
  const li = e.target.closest('.task-item')
  if (!li) return
  const id = li.dataset.id
  if (e.target.closest('.task-delete')) {
    updateTasks((tasks) => tasks.filter((task) => task.id !== id))
  } else if (e.target.closest('.task-check')) {
    updateTasks((tasks) => tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }
})

clearBtn.addEventListener('click', () => {
  updateTasks((tasks) => tasks.filter((task) => !task.completed))
})

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) loadTasks()
})

loadTasks()
