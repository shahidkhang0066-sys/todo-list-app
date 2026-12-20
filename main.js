import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = createClient(supabaseUrl, supabaseAnonKey)

const form = document.querySelector('#task-form')
const input = document.querySelector('#task-input')
const list = document.querySelector('#task-list')
const statusEl = document.querySelector('#status')
const emptyState = document.querySelector('#empty-state')
const taskCount = document.querySelector('#task-count')
const clearBtn = document.querySelector('#clear-completed')

let tasks = []

function setStatus(message, isError = false) {
  statusEl.textContent = message
  statusEl.classList.toggle('error', isError)
  if (message) {
    setTimeout(() => {
      if (statusEl.textContent === message) statusEl.textContent = ''
    }, 3000)
  }
}

function render() {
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

    li.append(checkbox, title, del)
    list.appendChild(li)
  }

  emptyState.hidden = tasks.length > 0
  const done = tasks.filter((t) => t.completed).length
  taskCount.textContent = tasks.length
    ? `${tasks.length - done} left, ${done} done`
    : ''
  clearBtn.hidden = done === 0
}

async function loadTasks() {
  const { data, error } = await supabase
    .from('tasks')
    .select('id, title, completed')
    .order('created_at', { ascending: false })

  if (error) {
    setStatus('Could not load your tasks. Please refresh.', true)
    return
  }
  tasks = data ?? []
  render()
}

async function addTask(title) {
  const { data, error } = await supabase
    .from('tasks')
    .insert({ title })
    .select('id, title, completed')

  if (error || !data || data.length === 0) {
    setStatus('Could not add the task. Please try again.', true)
    return
  }
  tasks.unshift(data[0])
  render()
}

async function toggleTask(id) {
  const task = tasks.find((t) => t.id === id)
  if (!task) return
  const next = !task.completed

  const { error } = await supabase
    .from('tasks')
    .update({ completed: next })
    .eq('id', id)

  if (error) {
    setStatus('Could not update the task. Please try again.', true)
    return
  }
  task.completed = next
  render()
}

async function deleteTask(id) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)

  if (error) {
    setStatus('Could not delete the task. Please try again.', true)
    return
  }
  tasks = tasks.filter((t) => t.id !== id)
  render()
}

async function clearCompleted() {
  const ids = tasks.filter((t) => t.completed).map((t) => t.id)
  if (ids.length === 0) return

  const { error } = await supabase.from('tasks').delete().in('id', ids)

  if (error) {
    setStatus('Could not clear tasks. Please try again.', true)
    return
  }
  tasks = tasks.filter((t) => !ids.includes(t.id))
  render()
}

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const title = input.value.trim()
  if (!title) return
  input.value = ''
  addTask(title)
})

list.addEventListener('click', (e) => {
  const li = e.target.closest('.task-item')
  if (!li) return
  const id = li.dataset.id
  if (e.target.closest('.task-delete')) {
    deleteTask(id)
  } else if (e.target.closest('.task-check')) {
    toggleTask(id)
  }
})

clearBtn.addEventListener('click', clearCompleted)

loadTasks()
