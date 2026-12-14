import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth.js'
import usePageMotion from '../hooks/usePageMotion.js'

function Login() {
  const pageRef = usePageMotion()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="auth-page" ref={pageRef}>
      <aside className="auth-aside" data-motion>
        <div className="brand" data-motion>IssueFlow</div>
        <div className="aside-copy" data-motion>
          <h1>Make work move forward.</h1>
          <p>Keep team tasks clear, conversations connected, and projects moving.</p>
        </div>
        <p className="auth-footnote">A calmer way to keep track of the work that matters.</p>
      </aside>
      <section className="auth-content" data-motion>
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="auth-intro">Sign in to continue to your workspace.</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <p role="alert">{error}</p>}
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </label>
            <button className="primary-button" type="submit" disabled={isLoading}>
              {isLoading ? 'Signing in…' : 'Continue'}
            </button>
          </form>
          <p className="auth-switch">
            New to IssueFlow?<Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Login
