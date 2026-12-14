import { Navigate, Route, Routes } from 'react-router-dom'
import useAuth from './context/useAuth.js'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import ProjectDetails from './pages/ProjectDetails.jsx'
import Register from './pages/Register.jsx'
import './App.css'

function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
      <Route
        path="/projects/:projectId"
        element={user ? <ProjectDetails /> : <Navigate to="/login" replace />}
      />
    </Routes>
  )
}

export default App
