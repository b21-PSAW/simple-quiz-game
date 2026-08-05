import { useEffect, useState } from 'react'
import { getLeaderboard, TOKEN_KEY } from '../api/api'
import '../styles/leaderboard-page.css'

function LeaderboardPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const token = localStorage.getItem(TOKEN_KEY)
        if (!token) {
          throw new Error('Please log in to view leaderboard.')
        }
        const data = await getLeaderboard(token)
        setRows(data.items || [])
      } catch (err) {
        setRows([])
        setError(err.message || 'Failed to load leaderboard.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const renderTable = () => (
    <table className="leaderboard-table">
      <thead>
        <tr>
          <th>Rank</th>
          <th>Player</th>
          <th>Score</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const initials = (row.username || '?')
            .slice(0, 2)
            .toUpperCase()

          const rankClass =
            row.rank <= 3 ? 'leaderboard-rank leaderboard-rank-top' : 'leaderboard-rank'

          return (
            <tr key={`${row.userId}-${row.rank}`}>
              <td>
                <span className={rankClass}>{row.rank}</span>
              </td>
              <td>
                <div className="leaderboard-player">
                  <span className="leaderboard-avatar">{initials}</span>
                  <strong>{row.username}</strong>
                </div>
              </td>
              <td>
                <strong>{row.score}</strong>
                <span className="leaderboard-score-total"> / {row.totalQuestions}</span>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )

  return (
    <section className="page-content leaderboard-page">
      <div className="leaderboard-shell">
        <header className="leaderboard-header">
          <h1>Leaderboard</h1>
          <p>See where you stand among the top 15 players on the leaderboard.</p>
        </header>

        <section className="leaderboard-wrap">
          {loading && <p className="leaderboard-state">Loading leaderboard...</p>}
          {!loading && error && <p className="leaderboard-state leaderboard-state-error">{error}</p>}
          {!loading && !error && rows.length === 0 && (
            <p className="leaderboard-state">No leaderboard data yet.</p>
          )}
          {!loading && !error && rows.length > 0 && renderTable()}
        </section>
      </div>
    </section>
  )
}

export default LeaderboardPage
