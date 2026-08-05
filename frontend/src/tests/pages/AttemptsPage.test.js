
import { render, screen, waitFor } from '@testing-library/react'
import AttemptsPage from '../../pages/AttemptsPage'
import { getMyAttempts, TOKEN_KEY } from '../../api/api'

jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ children, to, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    )
  }),
  { virtual: true }
)

jest.mock('../../api/api', () => ({
  TOKEN_KEY: 'quiz_token',
  getMyAttempts: jest.fn()
}))

describe('AttemptsPage', () => {
  beforeEach(() => {
    localStorage.setItem(TOKEN_KEY, 'mock-token')
    jest.clearAllMocks()
  })

  test('renders rows when API succeeds', async () => {
    getMyAttempts.mockResolvedValue({
      items: [
        {
          attemptId: 'a1',
          score: 8,
          totalQuestions: 10,
          createdAt: '2026-05-04T10:07:00.000Z'
        }
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false
      }
    })

    render(<AttemptsPage />)

    expect(screen.getByText('Loading history...')).toBeTruthy()
    await waitFor(() => expect(screen.getByText('8')).toBeTruthy())
    expect(screen.getByText('View')).toBeTruthy()
  })

  test('renders empty state', async () => {
    getMyAttempts.mockResolvedValue({
      items: [],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0,
        totalPages: 1,
        hasNext: false,
        hasPrev: false
      }
    })

    render(<AttemptsPage />)

    await waitFor(() => expect(screen.getByText('No attempts found yet.')).toBeTruthy())
  })

  test('renders API error state', async () => {
    getMyAttempts.mockRejectedValue(new Error('Failed to load history.'))

    render(<AttemptsPage />)

    await waitFor(() => expect(screen.getByText('Failed to load history.')).toBeTruthy())
  })
})

