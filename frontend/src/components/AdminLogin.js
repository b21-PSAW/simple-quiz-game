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

const adminLoginSchema = z.object({
  email: z.email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

function AdminLogin({ onLogin, onStatusChange, theme, onToggleTheme }) {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (values) => {
    try {
      const data = await loginUser(values)
      if (data.user?.role !== 'admin') {
        onStatusChange({
          type: 'error',
          text: 'This portal is for course administrators only. Please use the user sign-in page.',
        })
        return
      }
      onLogin(data.token, data.user)
      navigate('/admin')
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
          <div className="auth-top-actions">
            <button
              type="button"
              className="auth-moon-btn"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={onToggleTheme}
            >
              <img src={theme === 'dark' ? icon9 : icon1} alt="" className="auth-moon-icon" />
            </button>
          </div>
          <div className="auth-card">
            <p className="auth-eyebrow">administrator</p>
            <h2 className="auth-title">Admin sign in</h2>
            <p className="auth-subtitle">Manage questions and course content. User accounts cannot use this page.</p>
            <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
              <label className="auth-label" htmlFor="admin-login-email">
                Email
              </label>
              <input id="admin-login-email" className="auth-input" {...register('email')} autoComplete="username" />
              {errors.email && <p className="auth-error">{errors.email.message}</p>}
              <label className="auth-label" htmlFor="admin-login-password">
                Password
              </label>
              <input
                id="admin-login-password"
                className="auth-input"
                {...register('password')}
                type="password"
                autoComplete="current-password"
              />
              {errors.password && <p className="auth-error">{errors.password.message}</p>}
              <button className="auth-btn" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Sign in as admin'}
              </button>
            </form>
            <p className="auth-footer">
              <Link to="/login">Back to user login</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AdminLogin
