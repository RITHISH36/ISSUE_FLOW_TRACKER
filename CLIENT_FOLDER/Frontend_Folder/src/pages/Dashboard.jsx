import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth.js'
import usePageMotion from '../hooks/usePageMotion.js'
import apiUrl from '../config/api.js'

function Dashboard() {
  const pageRef = usePageMotion()
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingProjectId, setEditingProjectId] = useState(null)
  const [projectForm, setProjectForm] = useState({ name: '', description: '' })

  useEffect(() => {
    const controller = new AbortController()

    const loadMetrics = async () => {
      setLoading(true)
      setError('')

      try {
        const headers = { Authorization: `Bearer ${token}` }
        const responses = await Promise.all([
          fetch(apiUrl('/api/projects'), { headers, signal: controller.signal }),
          fetch(apiUrl('/api/issues?limit=1'), { headers, signal: controller.signal }),
          fetch(apiUrl('/api/issues?assignedToMe=true&limit=1'), {
            headers,
            signal: controller.signal,
          }),
        ])

        if (responses.some((response) => response.status === 401)) {
          logout()
          navigate('/login', { replace: true })
          return
        }

        const data = await Promise.all(
          responses.map(async (response) => {
            let payload
            try {
              payload = await response.json()
            } catch {
              payload = null
            }

            if (!response.ok) {
              throw new Error(
                typeof payload?.message === 'string'
                  ? payload.message
                  : 'Unable to load dashboard metrics.',
              )
            }

            return payload
          }),
        )

        const [projectData, issueData, assignedIssueData] = data
        const totalIssues = issueData?.pagination?.total
        const totalAssignedIssues = assignedIssueData?.pagination?.total

        if (
          !Array.isArray(projectData?.projects) ||
          !Number.isInteger(totalIssues) ||
          totalIssues < 0 ||
          !Number.isInteger(totalAssignedIssues) ||
          totalAssignedIssues < 0
        ) {
          throw new Error('The server returned invalid dashboard data.')
        }

        setProjects(projectData.projects)
        setMetrics({
          issues: totalIssues,
          assignedIssues: totalAssignedIssues,
        })
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load dashboard metrics.',
          )
        }
      } finally {
        setLoading(false)
      }
    }

    loadMetrics()
    return () => controller.abort()
  }, [token, logout, navigate])

  const sendProjectRequest = async (url, options = {}) => {
    let response
    try {
      response = await fetch(apiUrl(url), {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          ...options.headers,
        },
      })
    } catch {
      throw new Error('Unable to connect to IssueFlow. Please try again.')
    }

    let data
    try {
      data = await response.json()
    } catch {
      data = null
    }

    if (response.status === 401) {
      logout()
      navigate('/login', { replace: true })
      return null
    }

    if (!response.ok) {
      throw new Error(
        typeof data?.message === 'string'
          ? data.message
          : 'Unable to process the project request.',
      )
    }

    return data
  }

  const handleProjectSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const isEditing = editingProjectId !== null && editingProjectId !== 'new'
      const data = await sendProjectRequest(
        isEditing ? `/api/projects/${editingProjectId}` : '/api/projects',
        {
          method: isEditing ? 'PUT' : 'POST',
          body: JSON.stringify(projectForm),
        },
      )
      if (!data) return

      setProjects((currentProjects) => {
        if (isEditing) {
          return currentProjects.map((project) =>
            project._id === data.project._id ? data.project : project,
          )
        }
        return [data.project, ...currentProjects]
      })
      setProjectForm({ name: '', description: '' })
      setEditingProjectId(null)
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Unable to save the project.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (project) => {
    setEditingProjectId(project._id)
    setProjectForm({ name: project.name, description: project.description })
    setError('')
  }

  const handleCancelEdit = () => {
    setEditingProjectId(null)
    setProjectForm({ name: '', description: '' })
    setError('')
  }

  const handleDelete = async (projectId) => {
    if (!window.confirm('Delete this project?')) return

    setError('')
    try {
      const data = await sendProjectRequest(`/api/projects/${projectId}`, {
        method: 'DELETE',
      })
      if (!data) return
      setProjects((currentProjects) =>
        currentProjects.filter((project) => project._id !== projectId),
      )
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Unable to delete the project.',
      )
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <main className="dashboard-page" ref={pageRef}>
      <header className="dashboard-header">
        <div className="brand">IssueFlow</div>
        <button className="logout-button" type="button" onClick={handleLogout}>Log out</button>
      </header>
      <section className="dashboard-welcome" data-motion>
        <h2>Hello, {user?.name}</h2>
        <p>Here’s a quick look at what your team is working on.</p>
      </section>
      <section className="summary-grid" aria-label="Workspace summary">
        <article className="summary-card" data-motion>
          <p>Total projects</p>
          <strong>{loading ? '…' : projects.length}</strong>
        </article>
        <article className="summary-card" data-motion>
          <p>Total issues</p>
          <strong>{loading ? '…' : metrics?.issues ?? '—'}</strong>
        </article>
        <article className="summary-card" data-motion>
          <p>Assigned issues</p>
          <strong>{loading ? '…' : metrics?.assignedIssues ?? '—'}</strong>
        </article>
      </section>
      {loading && <p role="status">Loading dashboard metrics…</p>}
      {error && <p role="alert">{error}</p>}
      <section className="projects-section" aria-labelledby="projects-heading">
        <div className="projects-heading-row">
          <h3 id="projects-heading">Your projects</h3>
          {!editingProjectId && (
            <button
              className="primary-button"
              type="button"
              onClick={() => setEditingProjectId('new')}
            >
              Create project
            </button>
          )}
        </div>
        {(editingProjectId || editingProjectId === 'new') && (
          <form className="project-form" onSubmit={handleProjectSubmit}>
            <h4>{editingProjectId === 'new' ? 'New project' : 'Edit project'}</h4>
            <label>
              Project name
              <input
                maxLength={120}
                required
                value={projectForm.name}
                onChange={(event) =>
                  setProjectForm({ ...projectForm, name: event.target.value })
                }
              />
            </label>
            <label>
              Description
              <textarea
                maxLength={2000}
                rows={3}
                value={projectForm.description}
                onChange={(event) =>
                  setProjectForm({ ...projectForm, description: event.target.value })
                }
              />
            </label>
            <div className="project-actions">
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save project'}
              </button>
              <button className="secondary-button" type="button" onClick={handleCancelEdit}>
                Cancel
              </button>
            </div>
          </form>
        )}
        {!loading && projects.length === 0 && (
          <p>You don’t have any projects yet. Create one to get started.</p>
        )}
        <ul className="project-list">
          {projects.map((project) => (
            <li className="project-card" key={project._id}>
              <div>
                <h4><Link to={`/projects/${project._id}`}>{project.name}</Link></h4>
                <p>{project.description || 'No description provided.'}</p>
              </div>
              <div className="project-actions">
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => handleEdit(project)}
                >
                  Edit
                </button>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => handleDelete(project._id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default Dashboard
