import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerUser } from '../api/api'
import image1 from '../assets/images/image1.png'
import image2 from '../assets/images/image2.png'
import icon1 from '../assets/icons/icon1.png'
import icon9 from '../assets/icons/icon9.png'
import '../styles/auth.css'
import '../styles/register.css'

const registerSchema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters'),
  email: z.email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

function Register({ onStatusChange, theme, onToggleTheme }) {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (values) => {
    try {
      const { username, email, password } = values
      await registerUser({ username, email, password })
      onStatusChange({
        type: 'success',
        text: 'Registration successful.',
      })
      reset()
      navigate('/login', { replace: true })
    } catch (error) {
      onStatusChange({
        type: 'error',
        text: error.message || 'Registration failed.',
      })
    }
  }

  return (
    <section className="auth-page register-page">
      <div className="auth-layout">
        <div className="auth-visual">
          <img src={theme === 'dark' ? image2 : image1} alt="Quiz visual" className="auth-visual-image" />
        </div>
        <div className="auth-panel">
          <div className="auth-top-actions auth-top-actions--register">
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
            <p className="auth-eyebrow">Create account</p>
            <h2 className="auth-title">Join the Challenge</h2>
            <p className="auth-subtitle">Set up your account to begin playing and tracking progress.</p>
            <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
              <label className="auth-label" htmlFor="register-username">
                Username
              </label>
              <input id="register-username" className="auth-input" {...register('username')} />
              {errors.username && <p className="auth-error">{errors.username.message}</p>}
              <label className="auth-label" htmlFor="register-email">
                Email
              </label>
              <input id="register-email" className="auth-input" {...register('email')} />
              {errors.email && <p className="auth-error">{errors.email.message}</p>}
              <label className="auth-label" htmlFor="register-password">
                Password
              </label>
              <input
                id="register-password"
                className="auth-input"
                {...register('password')}
                type="password"
              />
              {errors.password && <p className="auth-error">{errors.password.message}</p>}
              <label className="auth-label" htmlFor="register-confirm-password">
                Confirm Password
              </label>
              <input
                id="register-confirm-password"
                className="auth-input"
                {...register('confirmPassword')}
                type="password"
              />
              {errors.confirmPassword && <p className="auth-error">{errors.confirmPassword.message}</p>}
              <button className="auth-btn" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Register'}
              </button>
            </form>
            <p className="auth-footer">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Register
