import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth.js'
import usePageMotion from '../hooks/usePageMotion.js'

function Register() {
  const pageRef = usePageMotion()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      await register(name.trim(), email, password)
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
          <h1>Good teams start here.</h1>
          <p>Bring your projects and team conversations into one clear space.</p>
        </div>
        <p className="auth-footnote">Set up a workspace flow that works for your team.</p>
      </aside>
      <section className="auth-content" data-motion>
        <div className="auth-card">
          <h2>Create your account</h2>
          <p className="auth-intro">A few details and you’re ready to explore.</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <p role="alert">{error}</p>}
            <label>
              Your name
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Name"
                autoComplete="name"
                maxLength={100}
                required
              />
            </label>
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
                placeholder="Create a password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            <button className="primary-button" type="submit" disabled={isLoading}>
              {isLoading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <p className="auth-switch">
            Already have an account?<Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Register
