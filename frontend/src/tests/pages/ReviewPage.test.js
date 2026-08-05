
import { render, screen, waitFor } from '@testing-library/react'
import ReviewPage from '../../pages/ReviewPage'
import { getAttemptById, TOKEN_KEY } from '../../api/api'

const mockUseParams = jest.fn()

jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ children, to, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    useParams: () => mockUseParams()
  }),
  { virtual: true }
)

jest.mock('../../api/api', () => ({
  TOKEN_KEY: 'quiz_token',
  getAttemptById: jest.fn()
}))

describe('ReviewPage', () => {
  beforeEach(() => {
    localStorage.setItem(TOKEN_KEY, 'mock-token')
    jest.clearAllMocks()
    mockUseParams.mockReturnValue({ attemptId: 'attempt-1' })
  })

  test('renders review summary and answers on success', async () => {
    getAttemptById.mockResolvedValue({
      attemptId: 'attempt-1',
      score: 8,
      totalQuestions: 10,
      answers: [
        {
          questionId: 'q1',
          selectedAnswer: 'A',
          isCorrect: true,
          questionSnapshot: {
            questionText: 'What is HTML?',
            options: ['A', 'B', 'C', 'D'],
            correctAnswer: 'A',
            explanation: 'Because A is correct.'
          }
        }
      ]
    })

    render(<ReviewPage />)

    await waitFor(() => expect(screen.getByText('Your Quiz Result')).toBeTruthy())
    expect(screen.getByText('OUT OF 10')).toBeTruthy()
    expect(screen.getByText('Review Answers')).toBeTruthy()
  })

  test('renders error state when API fails', async () => {
    getAttemptById.mockRejectedValue(new Error('Attempt not found'))

    mockUseParams.mockReturnValue({ attemptId: 'bad-id' })
    render(<ReviewPage />)

    await waitFor(() => expect(screen.getByText('Attempt not found')).toBeTruthy())
  })
})

