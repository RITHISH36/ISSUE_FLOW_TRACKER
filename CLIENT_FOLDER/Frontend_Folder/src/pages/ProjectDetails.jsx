import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useAuth from '../context/useAuth.js'
import usePageMotion from '../hooks/usePageMotion.js'
import apiUrl from '../config/api.js'

const priorities = ['low', 'medium', 'high', 'urgent']
const statuses = ['open', 'in_progress', 'blocked', 'resolved', 'closed']

const emptyIssueForm = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'open',
  dueDate: '',
  assignee: '',
}

const issueToForm = (issue) => ({
  title: issue.title,
  description: issue.description || '',
  priority: issue.priority,
  status: issue.status,
  dueDate: issue.dueDate ? issue.dueDate.slice(0, 10) : '',
  assignee: issue.assignee || '',
})

function IssueComments({ issue, userId, token, logout, navigate }) {
  const [isOpen, setIsOpen] = useState(false)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [content, setContent] = useState('')
  const [editingCommentId, setEditingCommentId] = useState(null)

  useEffect(() => {
    if (!isOpen) return undefined

    const controller = new AbortController()
    const loadComments = async () => {
      setLoading(true)
      setError('')

      try {
        const firstResponse = await fetch(
          apiUrl(`/api/issues/${issue._id}/comments?limit=100`),
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          },
        )

        if (firstResponse.status === 401) {
          logout()
          navigate('/login', { replace: true })
          return
        }

        let firstData
        try {
          firstData = await firstResponse.json()
        } catch {
          firstData = null
        }

        if (!firstResponse.ok) {
          throw new Error(
            typeof firstData?.message === 'string'
              ? firstData.message
              : 'Unable to load comments.',
          )
        }

        if (
          !Array.isArray(firstData?.comments) ||
          !Number.isInteger(firstData?.pagination?.pages) ||
          firstData.pagination.pages < 0
        ) {
          throw new Error('The server returned invalid comment data.')
        }

        const allComments = [...firstData.comments]
        for (let page = 2; page <= firstData.pagination.pages; page += 1) {
          const response = await fetch(
            apiUrl(`/api/issues/${issue._id}/comments?limit=100&page=${page}`),
            {
              headers: { Authorization: `Bearer ${token}` },
              signal: controller.signal,
            },
          )

          if (response.status === 401) {
            logout()
            navigate('/login', { replace: true })
            return
          }

          let data
          try {
            data = await response.json()
          } catch {
            data = null
          }

          if (!response.ok || !Array.isArray(data?.comments)) {
            throw new Error(
              typeof data?.message === 'string'
                ? data.message
                : 'Unable to load comments.',
            )
          }
          allComments.push(...data.comments)
        }

        setComments(allComments)
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load comments.',
          )
        }
      } finally {
        setLoading(false)
      }
    }

    loadComments()
    return () => controller.abort()
  }, [isOpen, issue._id, token, logout, navigate])

  const sendCommentRequest = async (url, options) => {
    let response
    try {
      response = await fetch(apiUrl(url), {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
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
          : 'Unable to process the comment request.',
      )
    }

    return response.status === 204 ? {} : data
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    const isEditing = editingCommentId !== null

    try {
      const data = await sendCommentRequest(
        isEditing
          ? `/api/comments/${editingCommentId}`
          : `/api/issues/${issue._id}/comments`,
        {
          method: isEditing ? 'PATCH' : 'POST',
          body: JSON.stringify({ content }),
        },
      )
      if (!data) return

      setComments((currentComments) =>
        isEditing
          ? currentComments.map((comment) =>
              comment._id === data.comment._id ? data.comment : comment,
            )
          : [...currentComments, data.comment],
      )
      setContent('')
      setEditingCommentId(null)
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Unable to save the comment.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return

    setError('')
    try {
      const data = await sendCommentRequest(`/api/comments/${commentId}`, {
        method: 'DELETE',
      })
      if (!data) return
      setComments((currentComments) =>
        currentComments.filter((comment) => comment._id !== commentId),
      )
      if (editingCommentId === commentId) {
        setEditingCommentId(null)
        setContent('')
      }
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Unable to delete the comment.',
      )
    }
  }

  return (
    <div className="issue-comments">
      <button
        className="comments-toggle"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? 'Hide comments' : 'Comments'}
      </button>
      {isOpen && (
        <section aria-label={`Comments for ${issue.title}`}>
          {loading && <p role="status">Loading comments…</p>}
          {error && <p role="alert">{error}</p>}
          {!loading && comments.length === 0 && <p>No comments yet.</p>}
          <ul className="comment-list">
            {comments.map((comment) => {
              const isAuthor = String(comment.author) === userId
              const isEditing = editingCommentId === comment._id

              return (
                <li className="comment-card" key={comment._id}>
                  {isEditing ? (
                    <form className="comment-form" onSubmit={handleSubmit}>
                      <label>
                        Edit comment
                        <textarea
                          maxLength={5000}
                          minLength={1}
                          required
                          rows={3}
                          value={content}
                          onChange={(event) => setContent(event.target.value)}
                        />
                      </label>
                      <div className="project-actions">
                        <button className="secondary-button" type="submit" disabled={saving}>
                          {saving ? 'Saving…' : 'Save'}
                        </button>
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => {
                            setEditingCommentId(null)
                            setContent('')
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p>{comment.content}</p>
                      <small>
                        {isAuthor ? 'You' : 'Team member'} ·{' '}
                        {new Date(comment.createdAt).toLocaleString()}
                      </small>
                      {isAuthor && (
                        <div className="project-actions">
                          <button
                            className="secondary-button"
                            type="button"
                            onClick={() => {
                              setEditingCommentId(comment._id)
                              setContent(comment.content)
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="secondary-button"
                            type="button"
                            onClick={() => handleDelete(comment._id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </li>
              )
            })}
          </ul>
          {editingCommentId === null && (
            <form className="comment-form" onSubmit={handleSubmit}>
              <label>
                Add a comment
                <textarea
                  maxLength={5000}
                  minLength={1}
                  required
                  rows={3}
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                />
              </label>
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? 'Posting…' : 'Post comment'}
              </button>
            </form>
          )}
        </section>
      )}
    </div>
  )
}

function ProjectDetails() {
  const pageRef = usePageMotion()
  const { projectId } = useParams()
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [issuesLoading, setIssuesLoading] = useState(true)
  const [error, setError] = useState('')
  const [issueError, setIssueError] = useState('')
  const [issueSaving, setIssueSaving] = useState(false)
  const [editingIssueId, setEditingIssueId] = useState(null)
  const [issueForm, setIssueForm] = useState(emptyIssueForm)

  useEffect(() => {
    const controller = new AbortController()

    const loadProject = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(apiUrl(`/api/projects/${projectId}`), {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })

        if (response.status === 401) {
          logout()
          navigate('/login', { replace: true })
          return
        }

        let data
        try {
          data = await response.json()
        } catch {
          data = null
        }

        if (!response.ok) {
          throw new Error(
            typeof data?.message === 'string'
              ? data.message
              : 'Unable to load this project.',
          )
        }

        if (!data?.project || typeof data.project.name !== 'string') {
          throw new Error('The server returned invalid project details.')
        }

        setProject(data.project)
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load this project.',
          )
        }
      } finally {
        setLoading(false)
      }
    }

    loadProject()
    return () => controller.abort()
  }, [projectId, token, logout, navigate])

  useEffect(() => {
    const controller = new AbortController()

    const loadIssues = async () => {
      setIssuesLoading(true)
      setIssueError('')

      try {
        const response = await fetch(
          apiUrl(`/api/issues?project=${encodeURIComponent(projectId)}&limit=100`),
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          },
        )

        if (response.status === 401) {
          logout()
          navigate('/login', { replace: true })
          return
        }

        let data
        try {
          data = await response.json()
        } catch {
          data = null
        }

        if (!response.ok) {
          throw new Error(
            typeof data?.message === 'string'
              ? data.message
              : 'Unable to load project issues.',
          )
        }

        if (
          !Array.isArray(data?.issues) ||
          !Number.isInteger(data?.pagination?.pages) ||
          data.pagination.pages < 0
        ) {
          throw new Error('The server returned invalid issue data.')
        }

        const allIssues = [...data.issues]
        for (let page = 2; page <= data.pagination.pages; page += 1) {
          const pageResponse = await fetch(
            apiUrl(`/api/issues?project=${encodeURIComponent(projectId)}&limit=100&page=${page}`),
            {
              headers: { Authorization: `Bearer ${token}` },
              signal: controller.signal,
            },
          )

          if (pageResponse.status === 401) {
            logout()
            navigate('/login', { replace: true })
            return
          }

          let pageData
          try {
            pageData = await pageResponse.json()
          } catch {
            pageData = null
          }

          if (!pageResponse.ok || !Array.isArray(pageData?.issues)) {
            throw new Error(
              typeof pageData?.message === 'string'
                ? pageData.message
                : 'Unable to load project issues.',
            )
          }
          allIssues.push(...pageData.issues)
        }

        setIssues(allIssues)
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setIssueError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load project issues.',
          )
        }
      } finally {
        setIssuesLoading(false)
      }
    }

    loadIssues()
    return () => controller.abort()
  }, [projectId, token, logout, navigate])

  const sendIssueRequest = async (url, options = {}) => {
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
          : 'Unable to process the issue request.',
      )
    }

    return response.status === 204 ? {} : data
  }

  const handleIssueSubmit = async (event) => {
    event.preventDefault()
    setIssueSaving(true)
    setIssueError('')

    const payload = {
      ...issueForm,
      project: projectId,
      assignee: issueForm.assignee || null,
      dueDate: issueForm.dueDate || null,
    }
    const isEditing = editingIssueId !== null && editingIssueId !== 'new'

    try {
      const data = await sendIssueRequest(
        isEditing ? `/api/issues/${editingIssueId}` : '/api/issues',
        {
          method: isEditing ? 'PATCH' : 'POST',
          body: JSON.stringify(
            isEditing
              ? {
                  title: payload.title,
                  description: payload.description,
                  priority: payload.priority,
                  status: payload.status,
                  dueDate: payload.dueDate,
                  assignee: payload.assignee,
                }
              : payload,
          ),
        },
      )
      if (!data) return

      setIssues((currentIssues) =>
        isEditing
          ? currentIssues.map((issue) =>
              issue._id === data.issue._id ? data.issue : issue,
            )
          : [data.issue, ...currentIssues],
      )
      setEditingIssueId(null)
      setIssueForm(emptyIssueForm)
    } catch (saveError) {
      setIssueError(
        saveError instanceof Error
          ? saveError.message
          : 'Unable to save the issue.',
      )
    } finally {
      setIssueSaving(false)
    }
  }

  const handleIssueEdit = (issue) => {
    setEditingIssueId(issue._id)
    setIssueForm(issueToForm(issue))
    setIssueError('')
  }

  const handleIssueCancel = () => {
    setEditingIssueId(null)
    setIssueForm(emptyIssueForm)
    setIssueError('')
  }

  const handleIssueDelete = async (issueId) => {
    if (!window.confirm('Delete this issue?')) return

    setIssueError('')
    try {
      const data = await sendIssueRequest(`/api/issues/${issueId}`, {
        method: 'DELETE',
      })
      if (!data) return

      setIssues((currentIssues) =>
        currentIssues.filter((issue) => issue._id !== issueId),
      )
      if (editingIssueId === issueId) {
        handleIssueCancel()
      }
    } catch (deleteError) {
      setIssueError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Unable to delete the issue.',
      )
    }
  }

  return (
    <main className="dashboard-page project-details-page" ref={pageRef}>
      <header className="dashboard-header">
        <Link className="brand" to="/dashboard">IssueFlow</Link>
        <div className="project-header-actions">
          <Link className="secondary-button" to="/dashboard">Back to dashboard</Link>
        </div>
      </header>
      {loading && <p role="status">Loading project…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && project && (
        <section className="project-details-card" data-motion>
          <p className="project-details-label">Project details</p>
          <h1>{project.name}</h1>
          <p>{project.description || 'No description provided.'}</p>
        </section>
      )}
      {!loading && project && (
        <section className="project-issues-section" aria-labelledby="issues-heading">
          <div className="projects-heading-row">
            <h2 id="issues-heading">Issues</h2>
            {editingIssueId === null && (
              <button
                className="primary-button"
                type="button"
                onClick={() => {
                  setEditingIssueId('new')
                  setIssueForm(emptyIssueForm)
                  setIssueError('')
                }}
              >
                Create issue
              </button>
            )}
          </div>
          {(editingIssueId !== null) && (
            <form className="project-form" onSubmit={handleIssueSubmit}>
              <h3>{editingIssueId === 'new' ? 'New issue' : 'Edit issue'}</h3>
              <label>
                Title
                <input
                  maxLength={200}
                  required
                  value={issueForm.title}
                  onChange={(event) =>
                    setIssueForm({ ...issueForm, title: event.target.value })
                  }
                />
              </label>
              <label>
                Description
                <textarea
                  maxLength={10000}
                  rows={4}
                  value={issueForm.description}
                  onChange={(event) =>
                    setIssueForm({ ...issueForm, description: event.target.value })
                  }
                />
              </label>
              <div className="issue-form-grid">
                <label>
                  Priority
                  <select
                    value={issueForm.priority}
                    onChange={(event) =>
                      setIssueForm({ ...issueForm, priority: event.target.value })
                    }
                  >
                    {priorities.map((priority) => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Status
                  <select
                    value={issueForm.status}
                    onChange={(event) =>
                      setIssueForm({ ...issueForm, status: event.target.value })
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status.replace('_', ' ')}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Due date
                  <input 
                    type="date"
                    value={issueForm.dueDate}
                    onChange={(event) =>
                      setIssueForm({ ...issueForm, dueDate: event.target.value })
                    }
                  />
                </label>
                <label>
                  Assignee
                  <select
                    value={issueForm.assignee}
                    onChange={(event) =>
                      setIssueForm({ ...issueForm, assignee: event.target.value })
                    }
                  >
                    <option value="">Unassigned</option>
                    <option value={user.id}>Me</option>
                  </select>
                </label>
              </div>
              <div className="project-actions">
                <button className="primary-button" type="submit" disabled={issueSaving}>
                  {issueSaving ? 'Saving…' : 'Save issue'}
                </button>
                <button className="secondary-button" type="button" onClick={handleIssueCancel}>
                  Cancel
                </button>
              </div>
            </form>
          )}
          {issuesLoading && <p role="status">Loading issues…</p>}
          {issueError && <p role="alert">{issueError}</p>}
          {!issuesLoading && issues.length === 0 && (
            <p>No issues in this project yet.</p>
          )}
          <ul className="project-list">
            {issues.map((issue) => (
              <li className="project-card issue-card" key={issue._id}>
                <div>
                  <h3>{issue.title}</h3>
                  <p>{issue.description || 'No description provided.'}</p>
                  <div className="issue-meta">
                    <span>{issue.status.replace('_', ' ')}</span>
                    <span>{issue.priority} priority</span>
                    <span>{issue.assignee ? 'Assigned to me' : 'Unassigned'}</span>
                    {issue.dueDate && (
                      <span>Due {new Date(issue.dueDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <div className="issue-actions">
                  <div className="project-actions">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => handleIssueEdit(issue)}
                    >
                      Edit
                    </button>
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => handleIssueDelete(issue._id)}
                    >
                      Delete
                    </button>
                  </div>
                  <IssueComments
                    issue={issue}
                    userId={user.id}
                    token={token}
                    logout={logout}
                    navigate={navigate}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}

export default ProjectDetails
