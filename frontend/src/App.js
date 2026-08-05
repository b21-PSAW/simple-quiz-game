import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { getCurrentUser, TOKEN_KEY } from './api/api'
import StatusBar from './components/StatusBar'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import QuizPage from './pages/QuizPage'
import LeaderboardPage from './pages/LeaderboardPage'
import AttemptsPage from './pages/AttemptsPage'
import ReviewPage from './pages/ReviewPage'
import AdminPage from './pages/AdminPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { AdminRoute, ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards'
import { persistTheme, readStoredTheme } from './theme'
import './styles/auth.css'

function AppContent() {
  const navigate = useNavigate()
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(true)
  const [status, setStatus] = useState(null)
  const [theme, setTheme] = useState(readStoredTheme)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    persistTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  useEffect(() => {
    if (!status) {
      return undefined
    }

    const timeoutId = setTimeout(() => {
      setStatus(null)
    }, 2200)

    return () => clearTimeout(timeoutId)
  }, [status])

  useEffect(() => {
    const restoreLogin = async () => {
      if (!token) {
        setBooting(false)
        return
      }

      try {
        const data = await getCurrentUser(token)
        setUser(data.user)
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        setToken('')
        setUser(null)
      } finally {
        setBooting(false)
      }
    }

    restoreLogin()
  }, [token])

  const handleLogin = (nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken)
    setToken(nextToken)
    setUser(nextUser)
    setStatus({ type: 'success', text: 'Login successful.' })
  }

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setUser(null)
    setStatus({ type: 'success', text: 'Logout successful.' })
  }

  const handleSessionExpired = () => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setUser(null)
    setStatus({ type: 'error', text: 'Your session expired. Please log in again.' })
    navigate('/login', { replace: true })
  }

  if (booting) {
    return (
      <>
        <StatusBar status={status} onClose={() => setStatus(null)} />
        <section className="auth-page">
          <div className="auth-card">
            <p className="auth-message">Restoring session...</p>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} theme={theme} onToggleTheme={toggleTheme} />
      <StatusBar status={status} onClose={() => setStatus(null)} />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute isLoggedIn={Boolean(token)} user={user}>
              <RegisterPage onStatusChange={setStatus} theme={theme} onToggleTheme={toggleTheme} />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute isLoggedIn={Boolean(token)} user={user}>
              <LoginPage onLogin={handleLogin} onStatusChange={setStatus} theme={theme} onToggleTheme={toggleTheme} />
            </PublicOnlyRoute>
          }
        />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute isLoggedIn={Boolean(token)}>
              <HomePage user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quiz"
          element={
            <ProtectedRoute isLoggedIn={Boolean(token)}>
              <QuizPage onStatusChange={setStatus} onSessionExpired={handleSessionExpired} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute isLoggedIn={Boolean(token)}>
              <LeaderboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attempts"
          element={
            <ProtectedRoute isLoggedIn={Boolean(token)}>
              <AttemptsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/review/:attemptId"
          element={
            <ProtectedRoute isLoggedIn={Boolean(token)}>
              <ReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute isLoggedIn={Boolean(token)} user={user} onAccessDenied={setStatus}>
              <AdminPage onStatusChange={setStatus} />
            </AdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
