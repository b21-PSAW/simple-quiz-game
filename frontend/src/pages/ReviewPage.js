import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useParams } from 'react-router-dom'
import { getAttemptById, TOKEN_KEY } from '../api/api'
import '../styles/review-page.css'


function ReviewPage() {
  const { attemptId } = useParams()
  const [attempt, setAttempt] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAttempt = async () => {
      setLoading(true)
      setError('')
      try {
        const token = localStorage.getItem(TOKEN_KEY)
        if (!token) {
          throw new Error('Please log in to view attempt details.')
        }
        const data = await getAttemptById(token, attemptId)
        setAttempt(data)
      } catch (err) {
        setAttempt(null)
        setError(err.message || 'Failed to load review details.')
      } finally {
        setLoading(false)
      }
    }
    fetchAttempt()
  }, [attemptId])

  if (loading) {
    return (
      <section className="page-content review-page">
        <div className="review-shell">Loading review...</div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="page-content review-page">
        <div className="review-shell review-error">{error}</div>
      </section>
    )
  }

  const answers = attempt?.answers || []

  return (
    <section className="page-content review-page">
      <div className="review-shell">
        <section className="review-summary">
          <h1>Your Quiz Result</h1>
          <div className="review-score-ring">
            <strong>{attempt?.score ?? 0}</strong>
            <span>OUT OF {attempt?.totalQuestions ?? 0}</span>
          </div>
          <div className="review-summary-actions">
            <Link to="/home" className="review-summary-btn">
              Back to Home
            </Link>
            <Link to="/leaderboard" className="review-summary-btn">
              View Leaderboard
            </Link>
          </div>
        </section>
        <h1>Review Answers</h1>
        {answers.map((item, idx) => {
          const q = item.questionSnapshot || {}
          return (
            <article className="review-card" key={`${item.questionId}-${idx}`}>
              <h2>
                {idx + 1}. {q.questionText}
              </h2>
              <div className="review-options">
                {(q.options || []).map((opt) => {
                  const isSelected = opt === item.selectedAnswer
                  const isCorrectAnswer = opt === q.correctAnswer
                  let className = 'review-option'
                  let statusText = ''
                  if (isSelected && item.isCorrect) {
                    className += ' review-option-correct'
                    statusText = 'Correct'
                  } else if (isSelected && !item.isCorrect) {
                    className += ' review-option-incorrect'
                    statusText = 'Incorrect'
                  } else if (isCorrectAnswer) {
                    className += ' review-option-plain-correct'
                  }

                  return (
                    <div className={className} key={opt}>
                      <span>{opt}</span>
                      {statusText && <strong>{statusText}</strong>}
                    </div>
                  )
                })}
              </div>
              <div className="review-insight">
                <h3>Review Insight</h3>
                <p>{q.explanation || 'No explanation available.'}</p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default ReviewPage
