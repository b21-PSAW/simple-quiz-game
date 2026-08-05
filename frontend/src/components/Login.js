import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginUser } from '../api/api'
import image1 from '../assets/images/image1.png'
import image2 from '../assets/images/image2.png'
import icon1 from '../assets/icons/icon1.png'
import icon9 from '../assets/icons/icon9.png'
import '../styles/auth.css'
import '../styles/login.css'

const loginSchema = z.object({
  email: z.email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const LOGIN_VIEWS = {
  user: {
    eyebrow: 'sign in',
    title: 'Welcome back !',
    subtitle: 'Continue to your personalized quiz workspace.',
    submitLabel: 'Login',
    expectedRole: 'user',
    roleDeniedText: 'This sign-in is for user accounts only. Switch to Administrator sign in.',
    nextRoute: '/home',
  },
  admin: {
    eyebrow: 'administrator',
    title: 'Admin sign in',
    subtitle: 'Manage questions and course content. User accounts cannot use this portal.',
    submitLabel: 'Sign in as admin',
    expectedRole: 'admin',
    roleDeniedText: 'You do not have permission to sign in as administrator.',
    nextRoute: '/admin',
  },
}

function Login({ onLogin, onStatusChange, theme, onToggleTheme }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState('user')
  const isAdminMode = mode === 'admin'
  const view = LOGIN_VIEWS[mode]

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const toggleMode = () => {
    setMode((current) => (current === 'user' ? 'admin' : 'user'))
    reset()
  }

  const onSubmit = async (values) => {
    try {
      const data = await loginUser(values)
      if (data.user?.role !== view.expectedRole) {
        onStatusChange({
          type: 'error',
          text: view.roleDeniedText,
        })
        return
      }
      onLogin(data.token, data.user)
      navigate(view.nextRoute)
    } catch (error) {
      onStatusChange({
        type: 'error',
        text: error.message || 'Login failed.',
      })
    }
  }

  return (
    <section className="auth-page login-page">
      <div className="auth-layout">
        <div className="auth-visual">
          <img src={theme === 'dark' ? image2 : image1} alt="Quiz visual" className="auth-visual-image" />
        </div>
        <div className="auth-panel">
          <div className="auth-panel-main">
            <div className="auth-top-actions">
              <button type="button" className="auth-mode-toggle" onClick={toggleMode}>
                {isAdminMode ? 'User sign in' : 'Administrator sign in'}
              </button>
              <button
                type="button"
                className="auth-moon-btn"
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                onClick={onToggleTheme}
              >
                <img src={theme === 'dark' ? icon9 : icon1} alt="" className="auth-moon-icon" />
              </button>
            </div>
            <div className="auth-card" key={mode}>
              <p className="auth-eyebrow">{view.eyebrow}</p>
              <h2 className="auth-title">{view.title}</h2>
              <p className="auth-subtitle">{view.subtitle}</p>
              <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
                <label className="auth-label" htmlFor="login-email">
                  Email
                </label>
                <input id="login-email" className="auth-input" {...register('email')} autoComplete="username" />
                {errors.email && <p className="auth-error">{errors.email.message}</p>}
                <label className="auth-label" htmlFor="login-password">
                  Password
                </label>
                <input
                  id="login-password"
                  className="auth-input"
                  {...register('password')}
                  type="password"
                  autoComplete="current-password"
                />
                {errors.password && <p className="auth-error">{errors.password.message}</p>}
                <button className="auth-btn" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : view.submitLabel}
                </button>
              </form>
              {!isAdminMode && (
                <p className="auth-footer">
                  No account? <Link to="/register">Create one</Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Login
