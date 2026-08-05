import Login from '../components/Login'

function LoginPage({ onLogin, onStatusChange, theme, onToggleTheme }) {
  return <Login onLogin={onLogin} onStatusChange={onStatusChange} theme={theme} onToggleTheme={onToggleTheme} />
}

export default LoginPage
