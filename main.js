const storageKey = 'todo-list.tasks'
const themeKey = 'todo-list.theme'

const form = document.querySelector('#task-form')
const input = document.querySelector('#task-input')
const list = document.querySelector('#task-list')
const statusEl = document.querySelector('#status')
const emptyState = document.querySelector('#empty-state')
const taskCount = document.querySelector('#task-count')
const clearBtn = document.querySelector('#clear-completed')

let currentFilter = 'all'
let searchQuery = ''

// Dark Mode styles inject karein
const darkStyle = document.createElement('style')
darkStyle.textContent = `
  body.dark-mode {
    background-color: #0f172a !important;
    color: #f8fafc !important;
  }
  body.dark-mode .container,
  body.dark-mode main,
  body.dark-mode .card,
  body.dark-mode .app,
  body.dark-mode > div,
  body.dark-mode section {
    background-color: #1e293b !important;
    color: #f8fafc !important;
    border-color: #334155 !important;
  }
  body.dark-mode input,
  body.dark-mode select,
  body.dark-mode .task-item {
    background-color: #334155 !important;
    color: #f8fafc !important;
    border-color: #475569 !important;
  }
  body.dark-mode input::placeholder {
    color: #94a3b8 !important;
  }
  body.dark-mode .task-title,
  body.dark-mode h1,
  body.dark-mode h2 {
    color: #f8fafc !important;
  }
  body.dark-mode p,
  body.dark-mode span:not(.task-priority),
  body.dark-mode #task-count,
  body.dark-mode #empty-state {
    color: #cbd5e1 !important;
  }
  body.dark-mode button {
    color: #f8fafc;
  }
  body.dark-mode .task-check,
  body.dark-mode .task-delete {
    border-color: #94a3b8 !important;
    color: #f8fafc !important;
  }
  body.dark-mode .task-delete svg {
    stroke: #f8fafc !important;
  }
  body.dark-mode #clear-completed {
    color: #38bdf8 !important;
  }
  body.dark-mode .task-item:not(.completed) .task-check {
    color: transparent !important;
    background-color: transparent !important;
  }
  body.dark-mode .task-item:not(.completed) .task-check svg {
    opacity: 0 !important;
    stroke: transparent !important;
  }
`
document.head.appendChild(darkStyle)

// Dark Mode toggle button
const themeBtn = document.createElement('button')
themeBtn.type = 'button'
themeBtn.style.cssText = 'padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-size:14px;margin-left:auto;'

function applyTheme(isDark) {
  document.body.classList.toggle('dark-mode', isDark)
  themeBtn.textContent = isDark ? '☀️' : '🌙'
  localStorage.setItem(themeKey, isDark ? 'dark' : 'light')
}

themeBtn.addEventListener('click', () => {
  const isDark = !document.body.classList.contains('dark-mode')
  applyTheme(isDark)
})

// Priority selector banayein
const prioritySelect = document.createElement('select')
prioritySelect.setAttribute('aria-label', 'Task priority')
prioritySelect.style.cssText = 'width:100%;padding:10px 12px;border-radius:8px;border:1px solid #cbd5e1;font-size:14px;margin:8px 0 0 0;box-sizing:border-box;background:#fff;color:#334155;cursor:pointer;'
prioritySelect.innerHTML = `
  <option value="low">🟢 Low Priority</option>
  <option value="medium" selected>🟡 Medium Priority</option>
  <option value="high">🔴 High Priority</option>
`

// Search box banayein
const searchInput = document.createElement('input')
searchInput.type = 'text'
searchInput.placeholder = 'Search tasks...'
searchInput.setAttribute('aria-label', 'Search tasks')
searchInput.style.cssText = 'width:100%;padding:10px 12px;border-radius:8px;border:1px solid #cbd5e1;font-size:14px;margin:10px 0 4px 0;box-sizing:border-box;'
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value
  loadTasks()
})

// Filter + Theme bar banayein
const filterBar = document.createElement('div')
filterBar.style.cssText = 'display:flex;align-items:center;gap:8px;margin:12px 0;'

const filters = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' }
]

const filterButtons = {}

filters.forEach((f) => {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.textContent = f.label
  btn.style.cssText = 'padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-size:13px;font-weight:500;color:#334155;'
  btn.addEventListener('click', () => {
    currentFilter = f.key
    updateFilterStyles()
    loadTasks()
  })
  filterButtons[f.key] = btn
  filterBar.appendChild(btn)
})

filterBar.appendChild(themeBtn)

if (list && list.parentNode) {
  list.parentNode.insertBefore(prioritySelect, list)
  list.parentNode.insertBefore(searchInput, list)
  list.parentNode.insertBefore(filterBar, list)
}

function updateFilterStyles() {
  filters.forEach((f) => {
    const btn = filterButtons[f.key]
    if (f.key === currentFilter) {
      btn.style.background = '#0284c7'
      btn.style.color = '#ffffff'
      btn.style.borderColor = '#0284c7'
    } else {
      btn.style.background = '#ffffff'
      btn.style.color = '#334155'
      btn.style.borderColor = '#cbd5e1'
    }
  })
}

function setStatus(message, isError = false) {
  statusEl.textContent = message
  statusEl.classList.toggle('error', isError)
}

function readTasks() {
  try {
    const raw = localStorage.getItem(storageKey)
    const parsed = JSON.parse(raw ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getPriorityStyle(priority) {
  if (priority === 'high') {
    return { label: 'High', bg: '#dc2626' }
  }
  if (priority === 'low') {
    return { label: 'Low', bg: '#16a34a' }
  }
  return { label: 'Med', bg: '#d97706' }
}

function render(tasks) {
  list.innerHTML = ''

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === 'active' && task.completed) return false
    if (currentFilter === 'completed' && !task.completed) return false
    if (searchQuery.trim() !== '' && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }
    return true
  })

  for (const task of visibleTasks) {
    const li = document.createElement('li')
    li.className = 'task-item' + (task.completed ? ' completed' : '')
    li.dataset.id = task.id

    const checkbox = document.createElement('button')
    checkbox.type = 'button'
    checkbox.className = 'task-check'
    checkbox.setAttribute('aria-label', task.completed ? 'Mark as incomplete' : 'Mark as complete')
    checkbox.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'

    const title = document.createElement('span')
    title.className = 'task-title'
    title.textContent = task.title

    // Priority Badge (solid color + white bold text)
    const badge = document.createElement('span')
    badge.className = 'task-priority'
    badge.title = 'Click to change priority'
    const pStyle = getPriorityStyle(task.priority || 'medium')
    badge.textContent = pStyle.label
    badge.style.cssText = 'font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;cursor:pointer;margin-left:auto;user-select:none;flex-shrink:0;'
    badge.style.setProperty('background-color', pStyle.bg, 'important')
    badge.style.setProperty('color', '#ffffff', 'important')

    const edit = document.createElement('button')
    edit.type = 'button'
    edit.className = 'task-edit'
    edit.setAttribute('aria-label', 'Edit task')
    edit.textContent = '✏️'
    edit.style.cssText = 'background:none;border:none;cursor:pointer;font-size:16px;padding:4px;margin-left:6px;'

    const del = document.createElement('button')
    del.type = 'button'
    del.className = 'task-delete'
    del.setAttribute('aria-label', 'Delete task')
    del.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'

    li.append(checkbox, title, badge, edit, del)
    list.appendChild(li)
  }

  if (visibleTasks.length > 0) {
    emptyState.hidden = true
  } else {
    emptyState.hidden = false
    emptyState.textContent = tasks.length === 0
      ? 'No tasks yet. Add one above to get started!'
      : 'No matching tasks found.'
  }

  const done = tasks.filter((t) => t.completed).length
  taskCount.textContent = tasks.length
    ? `${tasks.length - done} left, ${done} done`
    : ''
  clearBtn.hidden = done === 0
}

function updateTasks(updater) {
  const tasks = readTasks()
  const next = updater(tasks)
  localStorage.setItem(storageKey, JSON.stringify(next))
  render(next)
}

function loadTasks() {
  const tasks = readTasks()
  render(tasks)
}

updateFilterStyles()

// Saved theme load karein
applyTheme(localStorage.getItem(themeKey) === 'dark')

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const title = input.value.trim()
  if (!title) {
    setStatus('Please enter a task.', true)
    return
  }
  const priority = prioritySelect.value || 'medium'
  updateTasks((tasks) => [
    ...tasks,
    { id: Date.now().toString(), title, completed: false, priority }
  ])
  input.value = ''
  prioritySelect.value = 'medium'
  setStatus('')
})

list.addEventListener('click', (e) => {
  const li = e.target.closest('.task-item')
  if (!li) return
  const id = li.dataset.id

  if (e.target.closest('.task-delete')) {
    updateTasks((tasks) => tasks.filter((task) => task.id !== id))
  } else if (e.target.closest('.task-check')) {
    updateTasks((tasks) =>
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    )
  } else if (e.target.closest('.task-priority')) {
    updateTasks((tasks) =>
      tasks.map((task) => {
        if (task.id !== id) return task
        const current = task.priority || 'medium'
        const next =
          current === 'low' ? 'medium' : current === 'medium' ? 'high' : 'low'
        return { ...task, priority: next }
      })
    )
  } else if (e.target.closest('.task-edit')) {
    const tasks = readTasks()
    const current = tasks.find((task) => task.id === id)
    const newTitle = prompt('Edit task:', current ? current.title : '')
    if (newTitle !== null && newTitle.trim() !== '') {
      updateTasks((list) =>
        list.map((task) =>
          task.id === id ? { ...task, title: newTitle.trim() } : task
        )
      )
    }
  }
})

clearBtn.addEventListener('click', () => {
  updateTasks((tasks) => tasks.filter((task) => !task.completed))
})

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) loadTasks()
})

loadTasks()
