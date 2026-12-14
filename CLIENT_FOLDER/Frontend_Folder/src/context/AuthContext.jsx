import { useCallback, useMemo, useState } from 'react'
import AuthContext from './AuthContextStore.js'
import apiUrl from '../config/api.js'

const sessionKey = 'issueflow_session'

const isSafeUser = (user) =>
  user &&
  typeof user.id === 'string' &&
  typeof user.name === 'string' &&
  typeof user.email === 'string' &&
  typeof user.createdAt === 'string'

const readStoredSession = () => {
  try {
    const storedSession = localStorage.getItem(sessionKey)
    if (!storedSession) {
      return null
    }

    const session = JSON.parse(storedSession)
    if (typeof session.token === 'string' && session.token && isSafeUser(session.user)) {
      return { token: session.token, user: session.user }
    }

    localStorage.removeItem(sessionKey)
  } catch {
    localStorage.removeItem(sessionKey)
  }

  return null
}

const getResponseData = async (response) => {
  try {
    return await response.json()
  } catch {
    return null
  }
}

const saveSession = (data) => {
  if (
    !data ||
    typeof data.token !== 'string' ||
    !data.token ||
    !isSafeUser(data.user)
  ) {
    throw new Error('The server returned an invalid sign-in response.')
  }

  const user = {
    id: data.user.id,
    name: data.user.name,
    email: data.user.email,
    createdAt: data.user.createdAt,
  }
  const session = { token: data.token, user }

  try {
    localStorage.setItem(sessionKey, JSON.stringify(session))
  } catch {
    throw new Error('Your browser could not save the sign-in session.')
  }

  return session
}

function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)

  const authenticate = useCallback(async (endpoint, details) => {
    let response
    try {
      response = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      })
    } catch {
      throw new Error('Unable to connect to IssueFlow. Please try again.')
    }

    const data = await getResponseData(response)
    if (!response.ok) {
      throw new Error(
        typeof data?.message === 'string'
          ? data.message
          : 'Unable to authenticate. Please check your details and try again.',
      )
    }

    const savedSession = saveSession(data)
    setSession(savedSession)
    return savedSession.user
  }, [])

  const login = useCallback((email, password) =>
    authenticate('/api/auth/login', { email, password })
  , [authenticate])

  const register = useCallback((name, email, password) =>
    authenticate('/api/auth/register', { name, email, password })
  , [authenticate])

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(sessionKey)
    } catch {
      throw new Error('Your browser could not clear the sign-in session.')
    }

    setSession(null)
  }, [])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export { AuthProvider }
