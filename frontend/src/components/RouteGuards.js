import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'

export function ProtectedRoute({ isLoggedIn, children }) {
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  return children
}

const ADMIN_DENIED_FALLBACK = 'Admin access required'

function AdminAccessDeniedRedirect({ onNotify }) {
  const navigate = useNavigate()

  useEffect(() => {
    onNotify({ type: 'error', text: ADMIN_DENIED_FALLBACK })
    navigate('/home', { replace: true })
  }, [navigate, onNotify])

  return null
}

/** Logged-in admins only. Role from `/api/auth/me`; non-admins are redirected with a fixed message. */
export function AdminRoute({ isLoggedIn, user, onAccessDenied, children }) {
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }
  if (!user || user.role !== 'admin') {
    return <AdminAccessDeniedRedirect onNotify={onAccessDenied} />
  }
  return children
}

export function PublicOnlyRoute({ isLoggedIn, user, children }) {
  if (isLoggedIn) {
    const redirectPath = user?.role === 'admin' ? '/admin' : '/home'
    return <Navigate to={redirectPath} replace />
  }

  return children
}
