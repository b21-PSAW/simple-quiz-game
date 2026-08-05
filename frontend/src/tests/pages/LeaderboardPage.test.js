
import { render, screen, waitFor } from '@testing-library/react'
import LeaderboardPage from '../../pages/LeaderboardPage'
import { getLeaderboard, TOKEN_KEY } from '../../api/api'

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
  getLeaderboard: jest.fn()
}))

describe('LeaderboardPage', () => {
  beforeEach(() => {
    localStorage.setItem(TOKEN_KEY, 'mock-token')
    jest.clearAllMocks()
  })

  test('renders rows on success', async () => {
    getLeaderboard.mockResolvedValue({
      items: [
        { rank: 1, userId: 'u1', username: 'amy', score: 10, totalQuestions: 10 },
        { rank: 2, userId: 'u2', username: 'jack', score: 10, totalQuestions: 10 }
      ]
    })

    render(<LeaderboardPage />)

    await waitFor(() => expect(screen.getByText('amy')).toBeTruthy())
    expect(screen.getByText('amy')).toBeTruthy()
    expect(screen.getByText('jack')).toBeTruthy()
  })

  test('renders empty state', async () => {
    getLeaderboard.mockResolvedValue({ items: [] })

    render(<LeaderboardPage />)

    await waitFor(() => expect(screen.getByText('No leaderboard data yet.')).toBeTruthy())
  })

  test('renders error state', async () => {
    getLeaderboard.mockRejectedValue(new Error('Failed to load leaderboard.'))

    render(<LeaderboardPage />)

    await waitFor(() => expect(screen.getByText('Failed to load leaderboard.')).toBeTruthy())
  })
})

