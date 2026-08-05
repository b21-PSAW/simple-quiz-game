
import { render, screen, waitFor } from '@testing-library/react'
import { AdminRoute, ProtectedRoute, PublicOnlyRoute } from '../../components/RouteGuards'

const mockNavigate = jest.fn()

jest.mock(
  'react-router-dom',
  () => ({
    Navigate: ({ to }) => <div>{`NAVIGATE:${to}`}</div>,
    useNavigate: () => mockNavigate
  }),
  { virtual: true }
)

describe('RouteGuards', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('ProtectedRoute redirects unauthenticated user to login', () => {
    render(
      <ProtectedRoute isLoggedIn={false}>
        <div>HOME_CONTENT</div>
      </ProtectedRoute>
    )

    expect(screen.getByText('NAVIGATE:/login')).toBeTruthy()
  })

  test('AdminRoute redirects non-admin to home and calls notifier', async () => {
    const onAccessDenied = jest.fn()

    render(
      <AdminRoute isLoggedIn user={{ role: 'user' }} onAccessDenied={onAccessDenied}>
        <div>ADMIN_CONTENT</div>
      </AdminRoute>
    )

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/home', { replace: true }))
    expect(onAccessDenied).toHaveBeenCalledWith({
      type: 'error',
      text: 'Admin access required'
    })
  })

  test('PublicOnlyRoute redirects logged-in user to home', () => {
    render(
      <PublicOnlyRoute isLoggedIn user={{ role: 'user' }}>
        <div>LOGIN_CONTENT</div>
      </PublicOnlyRoute>
    )

    expect(screen.getByText('NAVIGATE:/home')).toBeTruthy()
  })
})

