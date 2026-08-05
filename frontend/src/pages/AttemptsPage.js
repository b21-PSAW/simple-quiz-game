import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyAttempts, TOKEN_KEY } from '../api/api'
import '../styles/history-page.css'

const PAGE_SIZE = 10

const formatAttemptDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).replace(',', ' -')
}

function AttemptsPage() {
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadPage = async (page) => {
    setLoading(true)
    setError('')
    try {
      const token = localStorage.getItem(TOKEN_KEY)
      if (!token) {
        throw new Error('Please log in to view your history.')
      }
      const data = await getMyAttempts(token, { page, pageSize: PAGE_SIZE })
      setRows(data.items || [])
      setPagination(data.pagination || pagination)
    } catch (err) {
      setRows([])
      setError(err.message || 'Failed to load history.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPage(1)
  }, [])

  const pageNumbers = useMemo(() => {
    return Array.from({ length: pagination.totalPages || 1 }, (_, i) => i + 1)
  }, [pagination.totalPages])

  return (
    <section className="page-content history-page">
      <div className="history-shell">
        <header className="history-header">
          <h1>Your Quiz History</h1>
          <p>Review your past performance and track improvements.</p>
        </header>

        <section className="history-table-wrap">
          {loading && <p className="history-state">Loading history...</p>}
          {!loading && error && <p className="history-state history-state-error">{error}</p>}
          {!loading && !error && rows.length === 0 && (
            <p className="history-state">No attempts found yet.</p>
          )}

          {!loading && !error && rows.length > 0 && (
            <>
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Score</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.attemptId}>
                      <td>{formatAttemptDate(row.createdAt)}</td>
                      <td>
                        <strong>{row.score}</strong>
                        <span> / {row.totalQuestions}</span>
                      </td>
                      <td>
                        <Link className="history-view-btn" to={`/review/${row.attemptId}`}>
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="history-pagination">
                <button
                  type="button"
                  onClick={() => loadPage(pagination.page - 1)}
                  disabled={!pagination.hasPrev || loading}
                >
                  Prev
                </button>
                {pageNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={num === pagination.page ? 'active' : ''}
                    onClick={() => loadPage(num)}
                    disabled={loading}
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => loadPage(pagination.page + 1)}
                  disabled={!pagination.hasNext || loading}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </section>
  )
}

export default AttemptsPage
