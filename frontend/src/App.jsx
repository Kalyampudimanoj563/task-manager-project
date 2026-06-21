import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:8082/api/tasks'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')

  async function loadTasks() {
    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Could not load tasks')
      setTasks(await response.json())
      setMessage('')
    } catch {
      setMessage('Start your Spring Boot backend, then refresh this page.')
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  async function addTask(event) {
    event.preventDefault()
    if (!title.trim()) {
      setMessage('Please write a task title.')
      return
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
      if (!response.ok) throw new Error('Could not create task')
      setTitle('')
      setDescription('')
      await loadTasks()
    } catch {
      setMessage('The task was not created. Check that the backend is running.')
    }
  }

  async function changeCompleted(task) {
    try {
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          completed: !task.completed,
        }),
      })
      if (!response.ok) throw new Error('Could not update task')
      await loadTasks()
    } catch {
      setMessage('The task was not updated. Check that the backend is running.')
    }
  }

  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Could not delete task')
      await loadTasks()
    } catch {
      setMessage('The task was not deleted. Check that the backend is running.')
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Task Manager</p>
        <h1>My tasks</h1>
        <p className="subtitle">Keep one clear list of what matters today.</p>
      </header>

      <section className="composer" aria-label="Add a task">
        <h2>Add a task</h2>
        <form onSubmit={addTask}>
          <label>
            Title
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Example: Learn React" />
          </label>
          <label>
            Description
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What do you want to do?" rows="3" />
          </label>
          <button type="submit">Add task</button>
        </form>
      </section>

      <section className="task-section" aria-label="Task list">
        <div className="section-heading">
          <h2>Your list</h2>
          <span>{tasks.length} task{tasks.length === 1 ? '' : 's'}</span>
        </div>

        {message && <p className="message">{message}</p>}

        {tasks.length === 0 && !message ? (
          <p className="empty-state">No tasks yet. Add your first one above.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li className={task.completed ? 'task completed' : 'task'} key={task.id}>
                <input
                  aria-label={`Mark ${task.title} as ${task.completed ? 'not completed' : 'completed'}`}
                  checked={task.completed}
                  onChange={() => changeCompleted(task)}
                  type="checkbox"
                />
                <div className="task-text">
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                </div>
                <button className="delete-button" onClick={() => deleteTask(task.id)} type="button">Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
