import Register from '../components/Register'

function RegisterPage({ onStatusChange, theme, onToggleTheme }) {
  return <Register onStatusChange={onStatusChange} theme={theme} onToggleTheme={onToggleTheme} />
}

export default RegisterPage
